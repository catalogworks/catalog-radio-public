"use client";

// Components
import { Heading, Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";

type FeatureCardProps = {
  title: string;
  description: string;
  className?: string;
  children: React.ReactNode;
};

export const FeatureCard = ({
  title,
  description,
  className = "",
  children,
}: FeatureCardProps) => (
  <div className={cn("flex flex-col w-full items-start text-left", className)}>
    <div className="h-75 w-full items-center justify-center rounded-2xl bg-background px-0">
      {children}
    </div>
    <div className="flex flex-col items-start justify-center px-2 py-4">
      <Heading
        as="h3"
        variant="h5"
        className="text-balance text-left text-base font-semibold sm:text-lg"
      >
        {title}
      </Heading>
      <Text className="text-pretty text-base font-normal leading-tight text-foreground-dim sm:text-balance sm:text-lg">
        {description}
      </Text>
    </div>
  </div>
);
