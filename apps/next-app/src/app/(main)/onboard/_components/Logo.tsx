import Image from "next/image";

type LogoProps = {
  className?: string;
  style?: React.CSSProperties;
};

export const Logo = ({ className, style }: LogoProps) => (
  <Image
    src="/assets/icons/logos/catalog/catalog-logo.svg"
    width={100}
    height={100}
    alt="Catalog logo"
    className={className}
    style={style}
  />
);
