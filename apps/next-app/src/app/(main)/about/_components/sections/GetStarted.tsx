"use client";

// Components
import { buttonVariants } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Typography";
import { Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Link from "next/link";
import { LabelRequestAccessCredenza } from "@/components/dialogs/LabelRequestAccessCredenza";
import { CreateAccountButton } from "../CreateAccountButton";

type BaseCardProps = {
  title: string;
  description: string;
  className?: string;
  descriptionClassName?: string;
  children: React.ReactNode;
};

const BaseCard = ({
  title,
  description,
  className,
  descriptionClassName,
  children,
}: BaseCardProps) => (
  <div
    className={cn(
      "flex flex-col gap-y-6 rounded-2xl bg-background p-6",
      className,
    )}
  >
    <div className="space-y-2">
      <Heading as="h2" variant="h4" className="font-medium text-foreground">
        {title}
      </Heading>
      <Text
        variant="text"
        className={cn("text-balance text-foreground", descriptionClassName)}
      >
        {description}
      </Text>
    </div>
    {children}
  </div>
);

export const GetStarted = () => (
  <section className="mx-auto flex w-full max-w-[950px] grow justify-center gap-3 px-4 max-md:flex-col sm:px-10">
    <BaseCard
      title="Get started"
      description="Create a free account to start uploading and supporting music on Catalog."
      className="flex-[3]"
      descriptionClassName="md:w-4/5"
    >
      <div className="flex gap-3">
        <CreateAccountButton />
        <Link href="/home" className={buttonVariants({ variant: "secondary" })}>
          Listen
        </Link>
      </div>
    </BaseCard>
    <BaseCard
      title="Run a label?"
      description="We're currently onboarding select labels with lifetime free accounts."
      className="flex-[2]"
    >
      <LabelRequestAccessCredenza />
    </BaseCard>
  </section>
);
