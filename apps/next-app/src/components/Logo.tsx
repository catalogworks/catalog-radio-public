"use client";

// Components
import Image from "next/image";
import Link from "next/link";

// Hooks
import { useUser } from "@/store/UserContext";

// Constants
import { IS_LOCAL_ENV, IS_PREVIEW_ENV } from "@/constants/env";

const logoFileName = `logo-light${
  IS_PREVIEW_ENV ? "-preview" : IS_LOCAL_ENV ? "-local" : ""
}`;

const src = `/assets/icons/logos/catalog/${logoFileName}.svg`;

type LogoProps = { width: number; height: number };

export const Logo = ({ width, height }: LogoProps) => {
  const { userId } = useUser();
  return (
    <Link href={userId ? "/home" : "/"} className="shrink-0" passHref>
      <Image
        src={src}
        alt="Catalog logo"
        width={width}
        height={height}
        draggable={false}
        className="select-none"
      />
    </Link>
  );
};
