// Utils
import { type Address, getAddress } from "viem";
import { getUserEmailsByIds, getUsersById } from "./users";
import { getSplitCreations } from "@/actions/splits";

// Types
import {
  Collaborator_Types_Enum,
  type GetUserByIdQuery,
  type Splits_Creation_Insert_Input,
} from "@/gql/types/__generated__/hasura/graphql";
import type { FormCollaborator } from "@/constants/forms/upload/collaborators";
import type {
  CollaboratorsStore,
  AllocatedCollaborator,
  AllocatedDraftRelease,
  AllocatedDraftTrack,
  AllocatedRelease,
  AllocatedTrack,
  DraftJsonbCollaborator,
  Collaborator,
} from "@/types/collaborators";
import type {
  ReleasePageDraftRelease,
  ReleasePageRelease,
} from "@/types/selectors";

import type { FormattedSplitRecipient } from "@/types/users";
import type { Split } from "@0xsplits/splits-sdk/types";
import type { SplitConfig } from "@/types/splits";

/**
 * rounds percentage allocation to a given precision
 */
const toPrecision = (percent: number, precision: number) => {
  const mult = 10 ** precision;
  return Math.round(percent * mult) / mult;
};

/**
 * Matches 0xSplits data with collaborators from the DB.
 * For mocked data, we default to "artist" type.
 * @param collaborators - the collaborators from the DB
 * @param users - the split recipients
 * @returns the list of allocated collaborators
 */
const matchWithCollaboratorsFromDB = (
  collaborators:
    | ReleasePageRelease["release_collaborators"]
    | ReleasePageRelease["tracks"][0]["track"]["collaborators"],
  users: FormattedSplitRecipient[] | null,
  creator: GetUserByIdQuery["users_by_pk"],
): AllocatedCollaborator[] => {
  if (!users) return [];

  const splits: AllocatedCollaborator[] = [];
  for (const user of users) {
    const collaborator = collaborators.find(
      (x) => x.collaborator_id === user.id,
    );
    const { id, percentAllocation, picture_uri } = user;
    const collaborator_id = id.toLowerCase() as Address;

    if (collaborator) {
      splits.push({
        collaborator_id,
        type: collaborator.type,
        percentage: toPrecision(percentAllocation, 2),
        handle: collaborator.user?.handle || null,
        name: collaborator.user?.name || null,
        picture_uri,
      });
    } else {
      const selfType = creator?.is_label
        ? Collaborator_Types_Enum.Other
        : Collaborator_Types_Enum.Artist;

      splits.push({
        collaborator_id,
        type:
          creator?.id === user.id ? selfType : Collaborator_Types_Enum.Artist,
        percentage: toPrecision(percentAllocation, 2),
        name: user.name,
        handle: user.handle,
        picture_uri,
      });
    }
  }
  return splits;
};

const createSplitWithRecipients = (
  owner: Address,
  payoutAddress: Address,
  recipients: Split["recipients"],
): Split => ({
  type: "SplitV2",
  address: payoutAddress,
  newPotentialController: null,
  controller: { address: owner },
  distributionsPaused: false,
  distributeDirection: "push",
  distributorFeePercent: 0,
  createdBlock: 0,
  recipients,
});

/**
 * Creates a Split object from a database representation of a split (that may not be on-chain)
 * */
const createFauxSplit = (
  splitCreation: Splits_Creation_Insert_Input,
  payoutAddress: Address,
): Split => {
  const splitConfig: SplitConfig = splitCreation.split;

  const recipients: Split["recipients"] = [];
  for (let i = 0; i < splitConfig.recipients.length; i++) {
    const recipient = splitConfig.recipients[i];
    const percentAllocation = splitConfig.allocations[i];
    recipients.push({
      recipient: { address: recipient },
      percentAllocation,
      ownership: BigInt(0), // not used
    });
  }

  return createSplitWithRecipients(
    splitCreation.owner as Address,
    payoutAddress,
    recipients,
  );
};

/**
 * Creates a fake split where the owner is 100% allocated and all collaborators are at 0%
 * */
const createFauxLabelSplit = (
  owner: Address,
  collaborators: Collaborator[],
): Split => {
  const otherRecipients: Split["recipients"] = collaborators.map((c) => ({
    recipient: { address: c.collaborator_id as Address },
    percentAllocation: 0,
    ownership: BigInt(0),
  }));
  const ownerSplit: Split["recipients"][0] = {
    recipient: { address: owner },
    percentAllocation: 100,
    ownership: BigInt(0),
  };
  const recipients = [ownerSplit, ...otherRecipients];
  return createSplitWithRecipients(owner, owner, recipients);
};

/**
 * Converts a payout address and list of allocated collaborators
 * @param payoutAddress - the payout address for the release
 * @param creatorId - the creator ID for the release
 * @param store - the collaborators store (for fetching split metadata and users)
 * @returns promise resolving to the list of allocated collaborators
 */
export const resolveCollaborators = async (
  payoutAddress: Address | undefined,
  creatorId: Address,
  collaborators:
    | ReleasePageRelease["release_collaborators"]
    | ReleasePageRelease["tracks"][0]["track"]["collaborators"],
  splitCreations: Splits_Creation_Insert_Input[],
  creator: GetUserByIdQuery["users_by_pk"],
  store: CollaboratorsStore,
): Promise<AllocatedCollaborator[]> => {
  const isFullLabelAllocation =
    creatorId === payoutAddress && collaborators.length;

  if (
    (!payoutAddress || creatorId === payoutAddress) && // no collaborators in this case
    !isFullLabelAllocation
  ) {
    return [];
  }

  const payoutAddressToUse = payoutAddress as Address;

  // TODO - if split_creations table has a transaction_hash, then we know
  // it's on-chain, and can fetch from 0xSplits. Otherwise, we should use
  // the config data in the db

  // fetch from 0xSplits
  const splitCreation = splitCreations.find(
    (x) => x.split_address?.toLowerCase() === payoutAddressToUse,
  );

  let splitMetadata: Split;

  if (isFullLabelAllocation) {
    splitMetadata = createFauxLabelSplit(creatorId, collaborators);
  } else if (!splitCreation || splitCreation?.transaction_hash) {
    const address = getAddress(payoutAddressToUse);
    try {
      const _splitMetadata = await store.getSplitMetadata(address);
      if (_splitMetadata) {
        splitMetadata = _splitMetadata;
      } else {
        return [];
      }
    } catch (_e) {
      console.error("error fetching onchain splits");
      return [];
    }
  } else {
    // we need to use the data from the splitCreation
    splitMetadata = createFauxSplit(splitCreation, payoutAddressToUse);
  }

  const splitUsers = await store.fetchSplitUsers(splitMetadata, creator);
  const formattedRecipients = matchWithCollaboratorsFromDB(
    collaborators,
    splitUsers,
    creator,
  );

  return formattedRecipients;
};

const getSplitsForRelease = async (
  release: ReleasePageRelease,
  jwt: string,
) => {
  const payoutAddresses = [release.payout_address as Address];
  for (const track of release.tracks) {
    if (track.track.payout_address) {
      payoutAddresses.push(track.track.payout_address as Address);
    }
  }
  const data = await getSplitCreations(payoutAddresses, jwt);
  return data?.splits_creation || [];
};

/**
 * Fetches all collaborators in the release from 0xSplits.
 * @param release - the release to fetch collaborators for
 * @param store - the collaborators store (for fetching split metadata and users)
 * @returns promise resolving to the release with collaborators attached
 */
export const fetchAndConstructCollaborators = async (
  release: ReleasePageRelease,
  releaseCreator: GetUserByIdQuery["users_by_pk"],
  jwt: string,
  store: CollaboratorsStore,
): Promise<AllocatedRelease> => {
  const splitCreations = await getSplitsForRelease(release, jwt);
  const { tracks, payout_address, release_collaborators, creator } = release;

  const releaseCollaborators = await resolveCollaborators(
    payout_address.toLowerCase() as Address,
    creator.id as Address,
    release_collaborators,
    splitCreations,
    releaseCreator,
    store,
  );

  const allocatedTracks: AllocatedTrack[] = [];

  for (const track of tracks) {
    const trackCollaborators = await resolveCollaborators(
      track.track.payout_address?.toLowerCase() as Address,
      release.creator.id as Address,
      track.track.collaborators,
      splitCreations,
      releaseCreator,
      store,
    );
    allocatedTracks.push({ ...track, trackCollaborators });
  }

  // fetch all emails for collaborators w/ type=other and no wallet id as name

  await resolveSecondaryCollaboratorEmails(
    allocatedTracks,
    releaseCollaborators,
  );

  return { ...release, tracks: allocatedTracks, releaseCollaborators };
};

const formToAllocatedCollaborator = (
  collaborator: FormCollaborator,
  picture_uri: string | undefined,
): AllocatedCollaborator => ({
  collaborator_id: collaborator.id,
  handle: collaborator.handle,
  email: collaborator.email,
  name: collaborator.name,
  percentage: toPrecision(Number.parseFloat(collaborator.percentage), 2),
  picture_uri,
  type: collaborator.type,
});

export const fetchAndConstructDraftCollaborators = async (
  draftRelease: ReleasePageDraftRelease,
): Promise<AllocatedDraftRelease> => {
  const { draft_tracks, splits } = draftRelease;

  const releaseSplits = splits as FormCollaborator[];

  const allocatedTracks: AllocatedDraftTrack[] = [];

  const userIds = [
    ...releaseSplits.map((x) => x.id),
    ...draft_tracks.flatMap(({ draft_track }) =>
      ((draft_track?.splits || []) as FormCollaborator[]).map((y) => y.id),
    ),
  ];
  const users = await getUsersById(userIds);

  if (draft_tracks) {
    for (const track of draft_tracks) {
      const trackSplitsFromDb = (track.draft_track?.splits ||
        []) as FormCollaborator[];

      const trackCollaboratorsFromDb = (track.draft_track?.collaborators ||
        []) as DraftJsonbCollaborator[];
      for (const collaborator of trackCollaboratorsFromDb) {
        if (
          !trackSplitsFromDb.some((x) => x.id === collaborator.collaboratorId)
        ) {
          // collaborator is missing from split (this can only happen as artist)
          // so add as 0% + type=Artist
          trackSplitsFromDb.push({
            ...collaborator,
            // unsure here, using collaboratorId as uuid
            uuid: collaborator.collaboratorId,
            id: collaborator.collaboratorId,
            percentage: "0",
            type: Collaborator_Types_Enum.Artist,
          });
        }
      }
      const trackCollaborators = trackSplitsFromDb.map((x) =>
        formToAllocatedCollaborator(
          x,
          users.find((user) => user.id === x.id)?.picture_uri || undefined,
        ),
      );
      allocatedTracks.push({ ...track, trackCollaborators });
    }
  }

  return {
    ...draftRelease,
    draft_tracks: allocatedTracks, // actually used by constructInitialUploadFormValuesFromDraft
    releaseCollaborators: releaseSplits.map((x) =>
      formToAllocatedCollaborator(
        x,
        users.find((user) => user.id === x.id)?.picture_uri || undefined,
      ),
    ),
  };
};

const collectAllSecondaryCollaborators = (
  tracks: AllocatedTrack[],
  releaseCollaborators: AllocatedCollaborator[],
) => {
  const collaborators: AllocatedCollaborator[] = [];
  for (const track of tracks) {
    collaborators.push(
      ...track.trackCollaborators.filter(
        (x) => x.type === Collaborator_Types_Enum.Other,
      ),
    );
  }
  collaborators.push(
    ...releaseCollaborators.filter(
      (x) => x.type === Collaborator_Types_Enum.Other,
    ),
  );
  return collaborators;
};

const resolveSecondaryCollaboratorEmails = async (
  tracks: AllocatedTrack[],
  releaseCollaborators: AllocatedCollaborator[],
) => {
  const collaborators = collectAllSecondaryCollaborators(
    tracks,
    releaseCollaborators,
  ).filter((x) => x.collaborator_id.startsWith(x.name || "0x"));

  const userIdsToFetchEmails = collaborators.map((x) => x.collaborator_id);

  if (userIdsToFetchEmails.length === 0) return;

  const emailsById = await getUserEmailsByIds(userIdsToFetchEmails);

  for (const collaborator of collaborators) {
    const match = emailsById.find((x) => x.id === collaborator.collaborator_id);
    if (match?.email) {
      collaborator.email = match.email;
    }
  }
};
