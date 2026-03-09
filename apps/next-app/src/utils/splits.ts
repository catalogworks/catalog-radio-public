// Utils
import { type Address, bytesToHex, getAddress } from "viem";

// Types
import { SplitV2Type } from "@0xsplits/splits-sdk/types";
import type { Split } from "@0xsplits/splits-sdk/types";
import type { SplitConfig } from "@/types/splits";
import type { DashboardRelease } from "@/types/selectors";

export interface MiniCollaborator {
  id: Address;
  percentage: string;
}

export const extractAddresses = (recipients: Split["recipients"]) =>
  recipients.map(({ recipient }) => recipient.address.toLowerCase() as Address);

// Formats an array of Collaborators into the recipient format required by the Splits SDK
const formatUploadRecipients = (collaborators: MiniCollaborator[]) => {
  const recipients = collaborators.map(({ id, percentage }) => ({
    address: getAddress(id),
    percentAllocation: Number(percentage),
  }));

  return recipients;
};

export const generateSplitArgs = (
  controller: Address,
  collaborators: MiniCollaborator[],
  salt: Address,
) => {
  const recipients = formatUploadRecipients(collaborators);
  return {
    recipients,
    distributorFeePercent: 0,
    totalAllocationPercent: 100,
    splitType: SplitV2Type.Push,
    controller,
    creator: controller,
    creatorAddress: controller,
    ownerAddress: controller,
    salt,
  };
};

type CompositeSplitRecipient = {
  address: Address;
  totalAllocation: number;
};

// generates split args for the release split
export const generateCompositeSplitArgs = (
  splitController: Address,
  tracks: {
    collaborators: MiniCollaborator[];
    trackSplits?: MiniCollaborator[];
  }[],
  salt: Address,
) => {
  const controller = splitController.toLowerCase() as Address;

  if (tracks.length === 1) {
    // we are in type single, which uses the `releaseCollaborators` in the form as source of truth
    return null;
  }

  const combinedRecipients: CompositeSplitRecipient[] = [];
  const totalAllocations = new Map<Address, number>();

  for (const track of tracks) {
    const trackSplits = track.trackSplits || track.collaborators;

    // if no collaborators, allocate 100% to the controller
    if (!trackSplits.filter((x) => x.id !== controller).length) {
      totalAllocations.set(
        controller,
        (totalAllocations.get(controller) || 0) + 100,
      );
    } else {
      const splitArgs = generateSplitArgs(controller, trackSplits, salt);

      for (const recipient of splitArgs.recipients) {
        const { percentAllocation } = recipient;
        const address = recipient.address.toLowerCase() as Address;
        if (totalAllocations.has(address)) {
          totalAllocations.set(
            address,
            (totalAllocations.get(address) || 0) + percentAllocation,
          );
        } else {
          totalAllocations.set(address, percentAllocation);
        }
      }
    }
  }

  let totalPercent = 0;
  totalAllocations.forEach((allocation, address) => {
    totalPercent += allocation;
    combinedRecipients.push({ address, totalAllocation: allocation });
  });

  const recipients = roundRecipientPercentages(
    combinedRecipients,
    totalPercent,
  );

  return {
    recipients,
    distributorFeePercent: 0,
    totalAllocationPercent: 100,
    splitType: SplitV2Type.Push,
    controller,
    creator: controller,
    creatorAddress: controller,
    ownerAddress: controller,
    salt,
  };
};

// rounds the recipient percentages to 2 decimal places
const roundRecipientPercentages = (
  recipients: CompositeSplitRecipient[],
  totalPercent: number,
) => {
  let adjustedTotalPercent = 0;
  return recipients?.map(({ address, totalAllocation }, index, arr) => {
    let percentAllocation = (totalAllocation / totalPercent) * 100;
    // round to 2 decimal places
    percentAllocation = Math.round(percentAllocation * 100) / 100;
    // adjust the last recipient to ensure total sum is 100
    if (index === arr.length - 1) {
      percentAllocation = Math.round((100 - adjustedTotalPercent) * 100) / 100;
    }
    adjustedTotalPercent += percentAllocation;
    return {
      address,
      percentAllocation,
    };
  });
};

export const toSplitConfig = (
  args: ReturnType<typeof generateSplitArgs>,
): SplitConfig => {
  const recipients = args.recipients.map((x) => x.address);
  const allocations = args.recipients.map((x) => x.percentAllocation);
  return {
    recipients,
    allocations,
    totalAllocation: args.totalAllocationPercent,
    distributionIncentive: args.distributorFeePercent,
  };
};

/**
 * generates a random salt to be used in deterministic split generation
 * */
export const generateSalt = () => {
  const randomBytes = crypto.getRandomValues(new Uint8Array(32));
  return bytesToHex(randomBytes);
};

export const areSplitsEqual = (
  splitConfigA: SplitConfig,
  splitConfigB: SplitConfig,
): boolean => {
  if (splitConfigA.recipients.length !== splitConfigB.recipients.length) {
    return false;
  }
  for (let i = 0; i < splitConfigA.recipients.length; i++) {
    if (splitConfigA.recipients[i] !== splitConfigB.recipients[i]) {
      return false;
    }
    if (splitConfigA.allocations[i] !== splitConfigB.allocations[i]) {
      return false;
    }
  }
  return true;
};

export const getSplitAllocationForRecipient = (
  splitConfig: SplitConfig | undefined,
  recipient: Address | null,
): number | undefined => {
  if (!splitConfig || !recipient) return undefined;

  const index = splitConfig.recipients.findIndex(
    (address) => address.toLowerCase() === recipient.toLowerCase(),
  );
  return index !== -1 ? splitConfig.allocations[index] : undefined;
};

const getEarningsByType = (
  userId: Address,
  value: number | undefined,
  splitConfig: SplitConfig,
): {
  nonSplitEarnings: number;
  splitEarnings: number;
} => {
  if (!splitConfig || !value) {
    return { nonSplitEarnings: value || 0, splitEarnings: 0 };
  }

  const allocation = getSplitAllocationForRecipient(splitConfig, userId) ?? 0;
  return { nonSplitEarnings: 0, splitEarnings: (value * allocation) / 100 };
};

export const calculateTotalSplitEarnings = (
  releases: DashboardRelease[],
  userId: Address,
) => {
  let totalNonSplitEarnings = 0;
  let totalSplitEarnings = 0;

  for (const release of releases) {
    const splitConfig: SplitConfig = release?.splits?.split;
    const releaseValue =
      release?.release_album_ids?.[0]?.cr_album?.[0]
        ?.total_value_received_by_artist ?? 0;

    const { splitEarnings, nonSplitEarnings } = getEarningsByType(
      userId,
      releaseValue,
      splitConfig,
    );
    totalNonSplitEarnings += nonSplitEarnings;
    totalSplitEarnings += splitEarnings;

    for (const { track } of release.tracks) {
      const splitConfig: SplitConfig = track.splits?.split;
      const tokenValue =
        track.cr_token?.[0]?.total_value_received_by_artist ?? 0;

      if (
        track.artist.id !== userId &&
        !track.collaborators.some((x) => x.collaborator_id === userId)
      ) {
        // user is not a part of this track (most likely a collaborator on another track in this release)
        continue;
      }
      const { splitEarnings, nonSplitEarnings } = getEarningsByType(
        userId,
        tokenValue,
        splitConfig,
      );
      totalNonSplitEarnings += nonSplitEarnings;
      totalSplitEarnings += splitEarnings;
    }
  }

  return { totalSplitEarnings, totalNonSplitEarnings };
};

/**
 * Returns true if a release has no earnings
 * */
export const doesReleaseHaveNoEarnings = (release: DashboardRelease) => {
  const ret =
    release.release_album_ids.length > 0 &&
    release.release_album_ids.every((x) =>
      x.cr_album.every((x) => !x.total_value_received_by_artist),
    );
  return ret;
};

/**
 * Returns a list of split addresses that refer to releases with no earnings
 * */
export const getSplitAddressesWithoutEarnings = (
  releases: DashboardRelease[],
  userId: Address,
) => {
  const splitAddressesWithoutEarnings: Address[] = [];
  for (const release of releases) {
    if (release.tracks.length > 1 && doesReleaseHaveNoEarnings(release)) {
      // no value received by this split, so we can assume it's a no-go
      if (release.splits?.split_address) {
        splitAddressesWithoutEarnings.push(
          release.splits.split_address as Address,
        );
      }
    }
  }

  for (const release of releases) {
    for (const { track } of release.tracks) {
      if (
        track.artist.id !== userId &&
        !track.collaborators.some((x) => x.collaborator_id === userId)
      ) {
        // user is not a part of this track (most likely a collaborator on another track in this release)
        continue;
      }
      if (
        track.cr_token?.[0] &&
        !track.cr_token?.[0].total_value_received_by_artist
      ) {
        if (track.splits?.split_address) {
          if (track.splits?.split_address === release.splits?.split_address) {
            if (!doesReleaseHaveNoEarnings(release)) {
              // if the release itself (which shares the split address) has some earnings, we skip
              continue;
            }
          }

          splitAddressesWithoutEarnings.push(
            track.splits.split_address as Address,
          );
        }
      }
    }
  }

  return splitAddressesWithoutEarnings;
};
