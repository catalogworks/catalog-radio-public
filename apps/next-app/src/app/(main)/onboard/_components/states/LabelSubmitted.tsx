// Components
import { buttonVariants } from "@/components/ui/Button";
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Link from "next/link";

type LabelSubmittedProps = { isInCredenza?: boolean };

export const LabelSubmitted = ({
  isInCredenza = false,
}: LabelSubmittedProps) => (
  <div
    className={cn(
      "flex flex-col justify-center gap-6",
      !isInCredenza && "items-center animate-slide-in-from-right-slow",
    )}
  >
    <Text className={cn(!isInCredenza && "text-center text-2xl leading-9")}>
      Thank you! We got your submission.
      <br />
      Keep an eye on your email :)
    </Text>
    <Link href={"/home"} className={buttonVariants({ variant: "secondary" })}>
      Explore music
    </Link>
  </div>
);
