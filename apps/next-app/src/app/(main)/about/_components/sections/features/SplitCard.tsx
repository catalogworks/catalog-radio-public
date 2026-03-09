"use client";

// Components
import { AnimatedBeam } from "@/components/magic-ui/AnimatedBeam";
import { Text } from "@/components/ui/Typography";
import { getFilebaseUrl } from "@/utils/links";
import Image from "next/image";

// Hooks
import { forwardRef, useRef } from "react";

const Circle = forwardRef<
  HTMLDivElement,
  { children?: React.ReactNode; className?: string }
>(({ children, className }, ref) => (
  <div
    ref={ref}
    className={`z-10 flex items-center justify-center gap-[2px] rounded-full border border-popover bg-gradient-to-b from-[#363636] to-[#2E2E2E] px-3 py-2 font-medium text-foreground-dim ${className || ""}`}
  >
    {children}
  </div>
));
Circle.displayName = "Circle";

const Square = forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode }
>(({ children }, ref) => (
  <div
    ref={ref}
    className="z-10 flex items-center justify-center gap-1 rounded-lg border border-popover bg-gradient-to-b from-[#363636] to-[#2E2E2E] p-1 font-medium text-foreground"
  >
    {children}
  </div>
));
Square.displayName = "Square";

const MoneyNode = ({
  ref,
}: { ref: React.RefObject<HTMLDivElement | null> }) => (
  <Circle ref={ref} className="py-3">
    <Image
      src="/assets/about/feature-cards/splits/money.svg"
      alt="Money"
      width={32}
      height={32}
    />
  </Circle>
);

const RecordArtworkNode = ({
  ref,
}: { ref: React.RefObject<HTMLDivElement | null> }) => (
  <Square ref={ref}>
    <Image
      src={getFilebaseUrl("QmYMF2VahDFVjeaJFXnncvJ9FkujL1Rj3DgBZXasBkmDAd")}
      alt="Album art"
      width={64}
      height={64}
      className="rounded object-cover"
    />
  </Square>
);

type RecipientProps = {
  ref: React.RefObject<HTMLDivElement | null>;
  percentage: number;
};

const Recipient = ({ ref, percentage }: RecipientProps) => (
  <Circle ref={ref}>
    <Image
      src="/assets/icons/misc/user.svg"
      alt="Split recipient"
      width={16}
      height={16}
      className="rounded object-cover"
    />
    <Text variant="textSmall" className="text-foreground-dim">
      {percentage}%
    </Text>
  </Circle>
);

export const SplitCard = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const recipient1Ref = useRef<HTMLDivElement>(null);
  const recipient2Ref = useRef<HTMLDivElement>(null);
  const recipient3Ref = useRef<HTMLDivElement>(null);
  const recordArtworkRef = useRef<HTMLDivElement>(null);
  const moneyRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden px-5 sm:px-15"
      ref={containerRef}
    >
      <div className="flex size-full max-w-lg flex-row items-stretch justify-between gap-10">
        <div className="flex flex-col justify-center">
          <MoneyNode ref={moneyRef} />
        </div>
        <div className="flex flex-col justify-center">
          <RecordArtworkNode ref={recordArtworkRef} />
        </div>
        <div className="flex flex-col justify-center gap-6">
          <Recipient ref={recipient1Ref} percentage={50} />
          <Recipient ref={recipient2Ref} percentage={40} />
          <Recipient ref={recipient3Ref} percentage={10} />
        </div>
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={recipient1Ref}
        toRef={recordArtworkRef}
        duration={5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={recipient2Ref}
        toRef={recordArtworkRef}
        duration={5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={recipient3Ref}
        toRef={recordArtworkRef}
        duration={5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={recordArtworkRef}
        toRef={moneyRef}
        duration={5}
      />
    </div>
  );
};
