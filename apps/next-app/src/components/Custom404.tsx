// Components
import Image from "next/image";
import Link from "next/link";

type Custom404Props = {
  message?: string;
  href?: string;
  className?: string;
};

export const Custom404 = ({
  message = "Find something you love",
  href = "/home",
  className = "flex h-screen w-full flex-col items-center justify-center",
}: Custom404Props) => {
  return (
    <div className={className}>
      <Image
        src="/assets/404.svg"
        alt="404"
        width={253}
        height={88}
        className="mb-6 select-none"
        draggable={false}
      />
      <Link href={href} className="text-base text-primary underline">
        {message}
      </Link>
    </div>
  );
};
