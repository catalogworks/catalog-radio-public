// Components
import { buttonVariants } from "@/components/ui/Button";
import { CommandEmpty } from "@/components/ui/Command";
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Link from "next/link";
import { CustomError } from "@/components/CustomError";

export const NoResults = ({ error }: { error?: boolean }) => (
  <CommandEmpty className="flex h-50 w-full flex-col items-center justify-center">
    {error ? (
      <CustomError
        error="We're having trouble fetching search results"
        className="w-fit"
      />
    ) : (
      <>
        <Text>Can’t find what you were looking for?</Text>
        <Link
          href="/home"
          className={cn(
            buttonVariants({ variant: "textUnderline" }),
            "text-base",
          )}
        >
          Discover something new
        </Link>
      </>
    )}
  </CommandEmpty>
);
