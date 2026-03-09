// Components
import { cn } from "@/utils/tailwind";
import Image from "next/image";

// Types
import type { CreditCardBrand } from "@/types/paymentMethods";

interface CardIconProps {
  brand: CreditCardBrand;
}

const getBrandFile = (brand: CreditCardBrand): string | undefined => {
  switch (brand) {
    case "AMEX":
      return "card-amex.svg";
    case "VISA":
      return "card-visa.svg";
    case "MASTERCARD":
      return "card-mastercard.svg";
    case "MAESTRO":
      return "card-maestro.svg";
    case "DISCOVER":
      return "card-discover.svg";
    case "DINERSCLUB":
      // the test card for dinersclub returned DISCOVER
      return "card-dinersclub.svg";
    // note: there are no test cards for the following card-types
    case "ENROUTE":
      return "card-enroute.svg";
    case "IDEAL":
      return "card-ideal.svg";
    case "JCB":
      return "card-jcb.svg";
    case "BANCONTACT":
      return "card-bancontact.svg";
    default:
      return undefined;
  }
};

export const CardIcon = ({ brand }: CardIconProps) => {
  const brandFile = getBrandFile(brand);
  const className = "my-auto h-4 w-8 rounded-sm";

  if (!brandFile) {
    return <div className={cn(className, "bg-[var(--palette-foreground)]")} />;
  }

  const baseSrc = "/assets/icons/cards";
  const src = `${baseSrc}/${getBrandFile(brand)}`;

  return (
    <Image
      src={src}
      className={className}
      width={40}
      height={10}
      draggable={false}
      alt={brand}
    />
  );
};
