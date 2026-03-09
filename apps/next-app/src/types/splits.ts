import type { Address } from "viem";

/**
 * Corresponds with the Split struct in SplitV2.sol
 * */
export interface SplitConfig {
  recipients: Address[];
  allocations: number[];
  totalAllocation: number;
  distributionIncentive: number;
}
