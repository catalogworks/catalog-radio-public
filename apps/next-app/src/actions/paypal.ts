// Utils
import {
  flattenPlayableRecord,
  getRecordDescription,
} from "@/utils/selectors/record";
import { calculatePayPalFee, getPayPalErrorMessage } from "@/utils/paypal";
import { setContext, captureException } from "@sentry/nextjs";
import { getChainIdForEnv } from "@/utils/chains";
import { shortenText } from "@/utils/strings";

// Types
import {
  type PayPalCaptureOrderResponse,
  type PayPalPurchaseMetadata,
  PayPalPurchaseOrderItemCategory,
} from "@/types/paypal";
import type { PlayableRecord, RecordWithDescription } from "@/types/selectors";
import type { GetUserPaymentMethodQuery } from "@/gql/types/__generated__/hasura/graphql";
import { RELEASE_TYPE } from "@/constants/release";
import type { Address } from "viem";

export const createPayPalOrder = async (
  checkoutData: PlayableRecord & RecordWithDescription,
  inputtedPrice: number | undefined,
  buyerAddress: Address,
  setError: (error: string) => void,
  savePreferredCard: boolean,
  requestId: string,
  referrerId?: Address,
  userPaymentMethod?: GetUserPaymentMethodQuery["user_payment_methods_by_pk"],
  setIsLoading?: (isLoading: boolean) => void,
) => {
  if (!inputtedPrice) return;

  const { description } = getRecordDescription(checkoutData);
  const { title, url, isCrTrack, creator } =
    flattenPlayableRecord(checkoutData);
  const { track, release } = checkoutData;

  // when buying a single, treat it as a track purchase
  const isRelease = !track && !!release && release.type !== RELEASE_TYPE.SINGLE;
  const id = isRelease
    ? release.id
    : (track?.id ?? release?.tracks[0].track.id);

  const paypalFee = calculatePayPalFee(inputtedPrice);
  const value = (inputtedPrice + paypalFee).toString();

  let purchaseType: PayPalPurchaseMetadata["purchaseType"];

  // determine purchase type
  if (isRelease) {
    purchaseType = "release";
  } else if (isCrTrack || release?.tracks.length === 1) {
    purchaseType = "track";
  } else {
    purchaseType = "cosign";
  }

  setIsLoading?.(true);

  try {
    const res = await fetch("/api/paypalCreateOrder", {
      method: "POST",
      body: JSON.stringify({
        cart_items: [
          {
            sku: id,
            name: title,
            quantity: 1,
            url,
            category: PayPalPurchaseOrderItemCategory.DIGITAL_GOODS,
            // image_url: `${artworkUri}.jpg`, // TODO — use actual mimeType
            unit_amount: { currency_code: "USD", value },
            ...(description // PayPal's max description length is 127 chars
              ? { description: shortenText(description, 127) }
              : {}),
          },
        ],
        metadata: {
          purchaseType,
          buyerAddress,
          chainId: getChainIdForEnv(),
          ...(isRelease ? { releaseId: id } : { trackId: id }),
          ...(referrerId &&
          referrerId.toLowerCase() !== creator.id.toLowerCase() &&
          referrerId.toLowerCase() !== buyerAddress.toLowerCase()
            ? { referralAddress0: referrerId }
            : {}),
        },
        savePreferredCard,
        paypalVaultId: userPaymentMethod?.paypal_vault_id,
        paypalCustomerId: userPaymentMethod?.paypal_customer_id,
        requestId,
      }),
    });
    const order = await res.json();
    return order.id;
  } catch (e) {
    const error = e as Error;
    setContext("checkoutData", {
      ...checkoutData,
      buyerAddress,
      inputtedPrice,
    });
    captureException(error);
    setError("We were unable to process your payment. Please try again.");
    console.error(error);
  } finally {
    if (setIsLoading) {
      setIsLoading(false);
    }
  }
};

const tryOrderCapture = async (
  orderId: string,
  requestId: string,
): Promise<PayPalCaptureOrderResponse> => {
  const res = await fetch("/api/paypalCaptureOrder", {
    method: "POST",
    body: JSON.stringify({ orderId, requestId }),
  });
  return await res.json();
};

export const captureOrder = async (orderId: string, requestId: string) => {
  try {
    const res = await tryOrderCapture(orderId, requestId);

    const { purchase_units, payment_source } = res;
    const { status, processor_response } =
      purchase_units[0].payments.captures[0];

    if (status === "DECLINED") {
      const errorMessage = getPayPalErrorMessage(
        processor_response.response_code,
      );
      setContext("PayPal Order Capture Error Reason", { errorMessage });
      throw new Error(errorMessage);
    }

    return payment_source;
  } catch (e) {
    const error = e as Error;
    captureException(error);
    console.error(error);
    throw error;
  }
};
