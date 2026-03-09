// Utils
import {
  areSplitsEqual,
  generateCompositeSplitArgs,
  generateSalt,
  generateSplitArgs,
  toSplitConfig,
} from "@/utils/splits";
import { getChainIdForEnv } from "@/utils/chains";
import { makeGqlRequest } from "@/utils/requests";
import { generateUUID } from "@/utils/id";

// Types
import {
  Collaborator_Types_Enum,
  CreateSplitsCreationsDocument,
  GetPayoutAddressesForReleaseDocument,
  GetSplitsByAddressesDocument,
  type Splits_Creation_Insert_Input,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { CreateSplitV2Config } from "@0xsplits/splits-sdk";
import type { SplitConfig } from "@/types/splits";
import type { Address, Hex } from "viem";
import type { UUID } from "@/types/misc";

export const storeSplits = async (
  splits: Splits_Creation_Insert_Input[],
  splitsToDelete: Address[],
  jwt: string,
) => {
  await makeGqlRequest({
    operation: CreateSplitsCreationsDocument,
    vars: {
      splits,
      splitAddresses: splitsToDelete,
    },
    jwt,
  });
};

/**
 * validates splits, transforming all recipients to lowercased
 * */
const toValidatedSplits = (
  splits: Splits_Creation_Insert_Input[],
): Splits_Creation_Insert_Input[] => {
  return splits.map((s) => ({
    ...s,
    split: {
      ...s.split,
      recipients: (s.split as SplitConfig).recipients.map((userId: Address) =>
        userId.toLowerCase(),
      ),
    },
  }));
};

export const getSplitCreations = async (addresses: Address[], jwt?: string) => {
  const res = await makeGqlRequest({
    operation: GetSplitsByAddressesDocument,
    vars: { addresses },
    jwt,
  });
  return res.data;
};

export const getExistingSplits = async (
  addresses: Address[],
  jwt: string,
): Promise<Address[]> => {
  const data = await getSplitCreations(addresses, jwt);
  return data?.splits_creation.map((x) => x.split_address as Address) || [];
};

/**
 * checks whether a split is unecessary (i.e. has the owner at 100% allocation)
 * @param split - split to check
 * @param owner - owner of the split
 * */
const isNoOpSplit = (split: SplitConfig, owner: Address) => {
  if (
    split.recipients.length === 1 &&
    split.recipients[0].toLowerCase() === owner.toLowerCase()
  ) {
    // TODO - fix the form so that it doesn't create a split with 0% allocation for just
    // the owner (that is not accessible from the UI)
    return true;
  }
  const index = split.recipients
    .map((x) => x.toLowerCase())
    .indexOf(owner.toLowerCase());
  const ownerAllocation = split.allocations[index];
  return ownerAllocation === 100;
};

export const getSplitsForRelease = async (
  releaseId: UUID,
  jwt: string,
): Promise<Record<UUID, ExistingSplit>> => {
  const res = await makeGqlRequest({
    operation: GetPayoutAddressesForReleaseDocument,
    vars: { releaseId },
    jwt,
  });

  const release = res.data?.releases_by_pk;
  if (!release) return {};

  const idToSplits: Record<UUID, ExistingSplit> = {};
  if (release.splits) {
    idToSplits[release.id] = {
      splitAddress: release.splits.split_address as Address,
      split: release.splits.split as SplitConfig,
      transactionHash: release.splits.transaction_hash as Address | null,
    };
  }
  for (const { track } of release.tracks) {
    if (track.splits) {
      idToSplits[track.id] = {
        splitAddress: track.splits.split_address as Address,
        split: track.splits.split as SplitConfig,
        transactionHash: track.splits.transaction_hash as Address | null,
      };
    }
  }
  return idToSplits;
};

export interface SplitsStore {
  determineSplitAddress: (splitConfig: CreateSplitV2Config) => Promise<Address>;
  storeSplits: (
    splits: Splits_Creation_Insert_Input[],
    splitsToDelete: Address[],
    jwt: string,
  ) => Promise<void>;
  getExistingSplits: (addresses: Address[], jwt: string) => Promise<Address[]>;
  generateSalt: () => Hex;
  getSplitsForRelease: (
    releaseId: UUID,
    jwt: string,
  ) => Promise<Record<UUID, ExistingSplit>>;
}

const getMissingSplitsFromForm = (
  formSplits: NonNullable<UploadFormValues["releaseSplits"]>,
  formArtists: NonNullable<UploadFormValues["releaseArtists"]>,
) => {
  if (formSplits.length === 1 && formSplits[0].percentage !== "100") {
    // singleton split should be 100 allocated
    formSplits[0].percentage = "100";
  }

  // any track artists missing should get added to track splits as a no-op
  for (const artist of formArtists) {
    if (!formSplits.some((x) => x.id === artist.id)) {
      formSplits.push({
        ...artist,
        id: artist.id as Address,
        percentage: "0",
        uuid: generateUUID(),
        type: Collaborator_Types_Enum.Artist,
      });
    }
  }
  return formSplits;
};

const getReleaseSplitsFromForm = (release: UploadFormValues) => {
  const releaseSplits = [...(release.releaseSplits ?? [])];
  const releaseArtists = release.releaseArtists ?? [];

  return getMissingSplitsFromForm(releaseSplits, releaseArtists);
};

const getTrackSplitsFromForm = (
  release: UploadFormValues,
  track: UploadFormValues["tracks"][0],
) => {
  const trackSplits = [
    ...(release.tracks.length === 1
      ? release.releaseSplits || []
      : track.trackSplits || track.collaborators),
  ];

  const trackArtists =
    (release.tracks.length === 1
      ? release.releaseArtists
      : track.trackArtists) ?? [];

  return getMissingSplitsFromForm(trackSplits, trackArtists);
};

/**
 * collects split configs from the form and stores them in our db to later be relayed
 * @param release - release form to upload
 * @param controller - controller of the split (i.e. the creator of the release)
 * @param releaseCompositeArgs - composite split args for a release (calculated from the tracks)
 * @param jwt - json web token for upload
 * @param store - injectable object containing functions related to fetching/storing splits
 * */
export const collectAndStoreSplits = async (
  release: UploadFormValues,
  controller: Address,
  releaseCompositeArgs: ReturnType<typeof generateCompositeSplitArgs> | null,
  jwt: string,
  store: SplitsStore,
) => {
  const previousSplits = release.releaseId
    ? await store.getSplitsForRelease(release.releaseId, jwt)
    : {};

  if (release.tracks.length > 1) {
    // since this a multi-track release, we calculate the composite args
    // of all the underlying track splits
    // Note: for singles, the `releaseSplits` form field acts as the source of truth, so there is
    // no need to calculate the composite.
    const salt = store.generateSalt();
    const compositeSplitArgs = generateCompositeSplitArgs(
      controller,
      release.tracks,
      salt,
    );
    releaseCompositeArgs = compositeSplitArgs;
  }

  const splitsToDelete: Address[] = [];

  const timeA = new Date().getTime();
  const splits: Splits_Creation_Insert_Input[] = [];

  if (release.tracks.length > 1) {
    release.releaseCollaborators.length = 0;
  }

  const releaseSplits = getReleaseSplitsFromForm(release);
  release.releaseSplits = releaseSplits;

  const promises: Promise<void>[] = [];
  const chain_id = getChainIdForEnv();

  if (releaseSplits.length > 0 || releaseCompositeArgs) {
    // we have at least 1 collaborator, so we have a split
    promises.push(
      new Promise((resolve) => {
        const salt = store.generateSalt();
        resolve(salt);
      }).then(async (salt) => {
        // we either use the releaseCompositeArgs we generated (if it's a multi-track release) or
        // use the releaseSplits form to generate split args (for a single)
        const split =
          releaseCompositeArgs ||
          generateSplitArgs(controller, releaseSplits, salt as Hex);

        const previousSplit =
          release.releaseId && previousSplits[release.releaseId];
        const splitConfig = toSplitConfig(split);
        if (previousSplit) {
          if (areSplitsEqual(splitConfig, previousSplit.split)) {
            release.releaseSplitAddress = previousSplit.splitAddress;
            return;
          }
          if (!previousSplit.transactionHash) {
            // delete splits that have not gone on-chain
            splitsToDelete.push(previousSplit.splitAddress);
          }
        }
        if (isNoOpSplit(splitConfig, split.controller)) {
          release.releaseSplitAddress = split.controller.toLowerCase();
          return;
        }
        const releaseSplitAddress = await store.determineSplitAddress(split);
        release.releaseSplitAddress = releaseSplitAddress;
        const releaseSplit = {
          split: splitConfig,
          salt: split.salt,
          owner: split.controller.toLowerCase(),
          creator: split.creator.toLowerCase(),
          split_address: releaseSplitAddress,
          chain_id,
        };
        splits.push(releaseSplit);
      }),
    );
  } else {
    // no release collaborators so we potentially need to delete
    const previousSplit =
      release.releaseId && previousSplits[release.releaseId];
    if (previousSplit) {
      if (!previousSplit.transactionHash) {
        // delete the split if it's not gone on-chain
        splitsToDelete.push(previousSplit.splitAddress);
      }
      release.releaseSplitAddress = controller;
    }
  }

  for (const track of release.tracks) {
    const trackSplits = getTrackSplitsFromForm(release, track);
    track.trackSplits = trackSplits;
    if (trackSplits.length > 0) {
      // we have at least 1 collaborator, so we have a split
      if (splits.some((s) => s.split_address === track.splitAddress)) {
        // skip duplicate split
        continue;
      }
      promises.push(
        new Promise((resolve) => {
          const salt = store.generateSalt();
          resolve(salt);
        }).then(async (salt) => {
          const split = generateSplitArgs(controller, trackSplits, salt as Hex);

          const previousSplit = track.trackId && previousSplits[track.trackId];
          const splitConfig = toSplitConfig(split);
          console.log("split config track=", splitConfig);
          if (previousSplit) {
            if (areSplitsEqual(splitConfig, previousSplit.split)) {
              console.log("track split did not change");
              track.splitAddress = previousSplit.splitAddress;
              return;
            }
            if (!previousSplit.transactionHash) {
              // delete the split if it's not gone on-chain
              splitsToDelete.push(previousSplit.splitAddress);
            }
          }
          if (isNoOpSplit(splitConfig, split.controller)) {
            track.splitAddress = split.controller.toLowerCase() as Address;
            return;
          }

          const splitAddress = await store.determineSplitAddress(split);
          track.splitAddress = splitAddress;
          splits.push({
            split: splitConfig,
            salt: split.salt,
            owner: split.controller.toLowerCase(),
            creator: split.creator.toLowerCase(),
            split_address: splitAddress,
            chain_id,
          });
        }),
      );
    } else {
      const previousSplit = track.trackId && previousSplits[track.trackId];
      if (previousSplit) {
        if (!previousSplit.transactionHash) {
          // delete the split if it's not gone on-chain
          splitsToDelete.push(previousSplit.splitAddress);
        }
      }
      track.splitAddress = controller;
    }
  }

  await Promise.all(promises);
  const timeB = new Date().getTime();

  console.log("SplitsSDK calls took %s ms", timeB - timeA);

  // only store new splits
  const existingSplits = await store.getExistingSplits(
    splits.map((x) => x.split_address as Address),
    jwt,
  );
  const newSplits = splits.filter(
    (x) => !existingSplits.includes(x.split_address as Address),
  );

  if (newSplits.length > 0 || splitsToDelete.length > 0) {
    await store.storeSplits(toValidatedSplits(newSplits), splitsToDelete, jwt);
  }

  return release;
};

export interface ExistingSplit {
  split: SplitConfig;
  splitAddress: Address;
  transactionHash: Address | null;
}
