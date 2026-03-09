// Utils
import { logPurchase } from "@/actions/logPurchase";
import { extractPayerCountryCodeFromCaptureOrderResponse } from "./paypal";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { PayPalCaptureOrderResponse } from "@/types/paypal";
import type { BuyableRelease, PlayableRecord } from "@/types/selectors";
import type { Address } from "viem";

export const logAndStoreInRedis = (
  paypalOrderId: string,
  checkoutData: PlayableRecord,
  inputtedPrice: number | null,
  paymentSource: PayPalCaptureOrderResponse["payment_source"],
  storePurchasedTrackInRedis: (x: string) => void,
  storePurchasedReleaseInRedis: (x: string) => void,
  userId: Address,
  jwt: string,
  paymentMethod: "Credit/Debit Card" | "USDC" | "PayPal" | "Apple Pay",
) => {
  if (paymentSource.apple_pay || paymentSource.paypal) {
    paymentMethod = paymentSource.apple_pay ? "Apple Pay" : "PayPal";
  }

  const { track, release } = checkoutData;
  let trackIdToLog: string | null = null;
  let listedPrice: number | null = null;
  let releaseIdToLog: string | null = null;
  if (track) {
    storePurchasedTrackInRedis(track.id);
    trackIdToLog = track.id;
    listedPrice = track.price || null;
  } else if (release) {
    if (release.type === RELEASE_TYPE.SINGLE) {
      const track = release.tracks[0].track.id;
      storePurchasedTrackInRedis(track);
      trackIdToLog = track;
      listedPrice = track.price || null;
    } else {
      storePurchasedReleaseInRedis(release.id);
      releaseIdToLog = release.id;
      listedPrice = (release as BuyableRelease).price || null;
    }
  }

  const countrycode =
    extractPayerCountryCodeFromCaptureOrderResponse(paymentSource);

  const creator_id = (track ? track.artist.id : release?.creator.id) as Address;
  if (creator_id) {
    logPurchase({
      creator_id,
      buyer_id: userId,
      track_id: trackIdToLog,
      purchase_method: paymentMethod,
      release_id: releaseIdToLog,
      purchase_price: inputtedPrice || null,
      listed_price: listedPrice,
      paypal_order_id: paypalOrderId,
      jwt,
      paypal_payment_country_code: countrycode || undefined,
    });
  }
};
