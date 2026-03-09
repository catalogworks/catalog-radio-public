// Components
import {
  CredenzaBody,
  CredenzaDescription,
  CredenzaFooter,
} from "@/components/ui/Credenza";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/Form";
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Image from "next/image";
import { CustomError } from "@/components/CustomError";
import { SlidingText } from "@/components/SlidingText";

import { useCheckout } from "@/store/CheckoutContext";
import { usePageName } from "@/hooks/usePageName";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

// Utils
import {
  flattenPlayableRecord,
  getCrRecordHasuraPrice,
} from "@/utils/selectors/record";
import { getRecordPrice } from "@/utils/selectors/price";
import { getCollaboratorsString } from "@/utils/collaborators";
import { trackClientEvent } from "@/utils/events/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { captureException } from "@sentry/nextjs";
import { cn } from "@/utils/tailwind";

// Constants
import {
  CHECKOUT_FORM_SCHEMA,
  type CheckoutFormValues,
  CheckoutView,
} from "@/constants/forms/checkout";
const { Confirmation, SelectPaymentMethod, Success } = CheckoutView;
import { CHECKOUT_PRICE_SUBMITTED } from "@/constants/mixpanel";

// Types
import type { CheckoutFlowProps } from "../CheckoutContent";
import { Separator } from "@/components/ui/Separator";

export const PriceInputView = (props: CheckoutFlowProps) => {
  const { checkoutData } = props;
  const { isOpen } = props;
  const { track, release } = checkoutData;
  const crHasuraPrice = getCrRecordHasuraPrice(checkoutData);
  const {
    title,
    creator,
    collaborators,
    displayedCollaborators,
    artworkSrc,
    artworkAlt,
    formattedPrice: hasuraFormattedPrice,
    showCreator,
    isCrTrack,
    isLegacyTrack,
  } = flattenPlayableRecord(checkoutData);

  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [priceDetails, setPriceDetails] = useState<{
    price: number | null;
    formattedPrice: string;
  } | null>(null);
  const showCosignPriceError =
    !isLoadingPrice && !priceDetails && isLegacyTrack;

  // Determine cosign price for legacy tracks
  useEffect(() => {
    // TODO — make this into a hook
    const fetchAsyncDetails = async () => {
      try {
        setIsLoadingPrice(true);
        const details = await getRecordPrice(checkoutData);
        setPriceDetails(details);
      } catch (error) {
        console.error(error);
        captureException(error);
      } finally {
        setIsLoadingPrice(false);
      }
    };
    if (isLegacyTrack) fetchAsyncDetails();
  }, [isLegacyTrack, checkoutData]);

  const showHasuraPrice = isCrTrack || release;
  const price = showHasuraPrice ? crHasuraPrice : priceDetails?.price;
  const formattedPrice = showHasuraPrice
    ? hasuraFormattedPrice
    : priceDetails?.formattedPrice;

  const {
    inputtedPrice: savedPrice,
    userPaymentMethod,
    setView,
    setPrice,
    setInputtedPrice,
  } = useCheckout();

  // Set price in CheckoutContext to avoid re-fetching cosign USD price
  useEffect(() => setPrice(price), [price, setPrice]);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(CHECKOUT_FORM_SCHEMA(price)),
    defaultValues: { inputtedPrice: savedPrice?.toString() ?? "" },
  });
  const { formState, watch, handleSubmit, reset } = form;
  const inputtedPrice = watch("inputtedPrice");

  const page = usePageName();

  const onSubmit = async (data: CheckoutFormValues) => {
    const { inputtedPrice } = data;
    setInputtedPrice(Number(inputtedPrice));
    const isCreditOrUsdc =
      userPaymentMethod?.default_payment_method === "Credit/debit Card" ||
      userPaymentMethod?.default_payment_method === "USDC";
    setView(
      Number(inputtedPrice)
        ? isCreditOrUsdc
          ? Confirmation
          : SelectPaymentMethod
        : Success,
    );
    trackClientEvent(CHECKOUT_PRICE_SUBMITTED, {
      track,
      release,
      creator,
      collaborators,
      price,
      inputtedPrice,
      page,
    });
  };

  const invalidPrice =
    Number(inputtedPrice) < price || (!price && Number(inputtedPrice) < 0.5);
  const showError = invalidPrice && formState.isSubmitted;
  const showThanks = !invalidPrice && Number(inputtedPrice) > price;
  const priceText =
    !price && !isLoadingPrice
      ? "$0 or at least 50¢"
      : `${isLoadingPrice ? "$..." : formattedPrice} or more`;

  // Reset the form when the dialog closes
  useEffect(() => {
    if (!isOpen) reset({ inputtedPrice: "" });
  }, [isOpen, reset]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const regex = /^\d*\.?\d{0,2}$/;
    if (regex.test(value) || value === "") {
      form.setValue("inputtedPrice", value);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-lg bg-[var(--palette-popover)] px-3 py-2">
        <Image
          src={artworkSrc}
          alt={artworkAlt}
          width={50}
          height={50}
          className="aspect-square rounded-md object-cover"
          priority
          placeholder="blur"
          blurDataURL={artworkSrc}
        />
        <div className="min-w-0 flex-1">
          <Text className="truncate">{title}</Text>
          <Text className="truncate text-[var(--palette-muted-foreground)]">
            {showCreator && creator.name}
            {getCollaboratorsString({
              collaborators: displayedCollaborators,
              showComma: !creator.isLabel,
            })}
          </Text>
        </div>
      </div>
      <Form {...form} key="priceInputForm">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-y-2"
        >
          <CredenzaBody className="flex flex-col gap-2">
            <FormField
              name="inputtedPrice"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      autoComplete="off"
                      onChange={handleInputChange}
                      endAdornment={
                        <Text
                          variant="textEmphasis"
                          className="font-semibold text-[var(--palette-muted-foreground)]"
                        >
                          USD
                        </Text>
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <SlidingText
              topText={priceText}
              bottomText="Extra support helps artists create more, thank you!"
              showBottom={showThanks}
              topClassName={cn(showError && "text-destructive")}
              bottomClassName="text-brand"
            />
            <Separator />
            <CredenzaDescription className="mb-4">
              <Text variant="textSmall">
                Get unlimited streaming and a lossless download. Every dollar
                goes directly to the artist.
              </Text>
            </CredenzaDescription>
            {showCosignPriceError && (
              <CustomError error="We're having trouble fetching the price of this track — try refreshing the page" />
            )}
          </CredenzaBody>
          <CredenzaFooter>
            <Button type="submit">Continue</Button>
          </CredenzaFooter>
        </form>
      </Form>
    </div>
  );
};
