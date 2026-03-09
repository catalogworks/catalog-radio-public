"use client";

// Components
import { Button, buttonVariants } from "@/components/ui/Button";
import { Heading, Text } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";

// Styles
import { PPNeueBit, PPNeueMontreal, IBMPlex, Interact } from "@/styles/fonts";
import { cn } from "@/utils/tailwind";

// Hooks
import { useEffect, useState } from "react";

// Utils
import { captureException } from "@sentry/nextjs";

const GlobalError = ({ error }: { error: Error & { digest?: string } }) => {
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <html
      lang="en"
      className={`${PPNeueBit.variable} ${PPNeueMontreal.variable} ${IBMPlex.variable} ${Interact.variable}`}
    >
      <body className="flex h-screen flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-8 text-center">
          <Heading variant="h2">🫠</Heading>
          <Text>
            The content of this page isn&apos;t able to load right now.
            <br />
            We&apos;re working on it!
          </Text>
          <Link
            href={"/home"}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-fit", // widthMode: "fit" isn't working for some reason here
            )}
          >
            Visit homepage
          </Link>
        </div>
        <Button
          onClick={() => setShowError(true)}
          variant="textUnderlineSecondary"
          className="absolute bottom-11"
        >
          View error
        </Button>
        {showError && (
          <div className="absolute bottom-6 flex max-w-[95vw] items-center gap-2 rounded-lg border bg-background p-3 sm:max-w-[80vw]">
            <Image
              src="/assets/icons/misc/error.svg"
              alt="Error"
              width={24}
              height={24}
            />
            <Text variant="textTiny" className="text-muted-foreground">
              {error.message}
            </Text>
          </div>
        )}
      </body>
    </html>
  );
};

export default GlobalError;
