// Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Separator } from "@/components/ui/Separator";
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import { Tooltip } from "./Tooltip";

// Hooks
import { usePlayer } from "@/store/MusicPlayerContext";
import { useCheckout } from "@/store/CheckoutContext";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { getCollaboratorsString } from "@/utils/collaborators";
import { formatUsd } from "@/utils/strings";

type PriceLineItemProps = {
  label: string;
  amount: number;
  tooltipText?: string;
};

const PriceLineItem = ({ label, amount, tooltipText }: PriceLineItemProps) => (
  <div className="flex items-center justify-between text-sm">
    <div className="flex items-center gap-1">
      <Text
        variant="textSmall"
        className="text-[var(--palette-secondary-foreground)]"
      >
        {label}
      </Text>
      {!!tooltipText && <Tooltip text={tooltipText} />}
    </div>
    <Text
      variant="textSmall"
      className="text-[var(--palette-secondary-foreground)]"
    >
      {formatUsd(amount)}
    </Text>
  </div>
);

export const PurchaseDetails = () => {
  const { checkoutData } = usePlayer();
  const { inputtedPrice, priceInfo } = useCheckout();

  if (!checkoutData || !priceInfo) return null;

  const {
    title,
    showCreator,
    creator,
    artworkSrc,
    artworkAlt,
    displayedCollaborators,
  } = flattenPlayableRecord(checkoutData);

  const { totalPrice: total, paypalFee, gasFeeUsd, tax } = priceInfo;

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="price-breakdown" className="border-none">
        <div className="rounded-lg bg-[var(--palette-popover)] px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center space-x-4">
              <div className="relative h-[50px] w-[50px] flex-shrink-0">
                <Image
                  src={artworkSrc}
                  alt={artworkAlt}
                  fill
                  className="rounded-md object-cover"
                />
              </div>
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
            <AccordionTrigger className="flex items-center p-0 text-[var(--palette-foreground)]">
              <Text className="mr-2 flex-shrink-0">{formatUsd(total)}</Text>
            </AccordionTrigger>
          </div>
          <AccordionContent className="pb-0">
            <Separator className="my-3" />
            <div className="flex flex-col gap-1">
              <PriceLineItem label="Price" amount={inputtedPrice ?? 0} />
              {!!paypalFee && (
                <PriceLineItem
                  label="Processing fee"
                  amount={paypalFee}
                  tooltipText="Payment processor fees for this payment method"
                />
              )}
              {!!gasFeeUsd && (
                <PriceLineItem
                  label="Network fee"
                  amount={gasFeeUsd}
                  tooltipText="This is the gas fee to make this transaction on the Base network"
                />
              )}
              {!!tax && (
                <PriceLineItem
                  label="Tax"
                  amount={tax}
                  tooltipText="Tax is calculated based on your location and the purchase price"
                />
              )}
            </div>
          </AccordionContent>
        </div>
      </AccordionItem>
    </Accordion>
  );
};
