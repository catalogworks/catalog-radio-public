"use client";

// Hooks
import { useEffect } from "react";
import { useReferral } from "@/store/ReferralContext";

// Types
import type { Address } from "viem";

export const ReferralWrapper = ({
  children,
  creatorId,
}: {
  children: React.ReactNode;
  creatorId: Address;
}) => {
  const { setCreatorId } = useReferral();

  // biome-ignore lint/correctness/useExhaustiveDependencies: stable setter (identiy never changes)
  useEffect(() => {
    if (creatorId) setCreatorId(creatorId);
  }, [creatorId]);
  return <>{children}</>;
};
