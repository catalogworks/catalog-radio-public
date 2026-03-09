// Utils
import { getIsCrTrack } from "./selectors/track";

// Types
import type {
  CrTrackWithSupporters,
  DashboardRecord,
  DashboardRelease,
  DashboardTrack,
  LegacyTrackWithSupporters,
  RecordPageRecord,
  ReleaseWithSupporters,
  TrackWithSupporters,
} from "@/types/selectors";
import { RELEASE_TYPE } from "@/constants/release";
import type { Address } from "viem";

// Remove duplicate supporters
const filterDuplicateSupporters = (ids: Address[]) => {
  return ids.reduce((uniqueIds, id) => {
    if (!uniqueIds.includes(id)) uniqueIds.push(id);
    return uniqueIds;
  }, [] as Address[]);
};

// Remove duplicates, use earliest purchase timestamp
const filterDuplicateSupportersWithPurchaseTimestamp = (
  purchasers: {
    id: Address;
    purchaseTimestamp: Date;
  }[],
) => {
  const uniquePurchasers: {
    [key: string]: { id: Address; purchaseTimestamp: Date };
  } = {};

  for (const purchaser of purchasers) {
    const existing = uniquePurchasers[purchaser.id];
    if (
      !existing ||
      new Date(purchaser.purchaseTimestamp) <
        new Date(existing.purchaseTimestamp)
    ) {
      uniquePurchasers[purchaser.id] = purchaser;
    }
  }

  return Object.values(uniquePurchasers);
};

const getReleaseSupportersIds = (release: ReleaseWithSupporters) => {
  // TEMP fix until we purge existing dev purchases with cr_albums returning null releases
  // ? can we safely remove this now ?
  if (!release) return [];

  const { release_album_ids, tracks } = release;

  const supporterIds: Address[] = [];

  // get supporters from all historical album_ids for a given release
  const releaseSupportersIds =
    release_album_ids?.flatMap(
      ({ cr_album }) =>
        (cr_album[0].cr_album_purchaseds.map(
          ({ recipient }) => recipient,
        ) as Address[]) ?? [],
    ) ?? [];
  supporterIds.push(...releaseSupportersIds);

  // for releases of type Single, get the supporters from the cr_token
  if (release.type === RELEASE_TYPE.SINGLE) {
    const singleReleaseCrTrackSupportersIds =
      tracks?.[0]?.track.cr_token?.[0]?.cr_token_purchaseds?.map(
        ({ recipient }) => recipient as Address,
      ) ?? [];

    supporterIds.push(...singleReleaseCrTrackSupportersIds);
  }

  return filterDuplicateSupporters(supporterIds);
};

const getReleaseReferrerIds = (release: DashboardRelease) => {
  // TEMP fix until we purge existing dev purchases with cr_albums returning null releases
  // ? can we safely remove this now ?
  if (!release) return [];

  const { release_album_ids, tracks } = release;

  const referrerIds: Address[] = [];

  // get supporters from all historical album_ids for a given release
  const releaseReferrerIds =
    release_album_ids?.flatMap(
      ({ cr_album }) =>
        (cr_album[0].cr_album_purchaseds.map(
          ({ referral0 }) => referral0,
        ) as Address[]) ?? [],
    ) ?? [];
  referrerIds.push(...releaseReferrerIds);

  for (const { track } of release.tracks) {
    if (getIsCrTrack(track)) {
      referrerIds.push(...getTrackReferrerIds(track as DashboardTrack, true));
    }
  }

  // for releases of type Single, get the referrers from the cr_token
  if (release.type === RELEASE_TYPE.SINGLE) {
    const singleReleaseCrTrackSupportersIds =
      tracks?.[0]?.track.cr_token?.[0]?.cr_token_purchaseds.map(
        ({ referral0 }) => referral0 as Address,
      ) ?? [];

    referrerIds.push(...singleReleaseCrTrackSupportersIds);
  }

  return filterDuplicateSupporters(referrerIds);
};

const getReleaseSupporterIdsWithEarliestPurchaseTimestamp = (
  release: ReleaseWithSupporters,
) => {
  if (!release) return [];

  const { release_album_ids, tracks } = release;

  const fallbackDate = new Date();

  const supporterIdsWithPurchaseTimestamp: {
    id: Address;
    purchaseTimestamp: Date;
  }[] = [];

  // get supporters from all historical album_ids for a given release
  const releaseSupportersWithPurchaseTimestamp =
    release_album_ids?.flatMap(
      ({ cr_album }) =>
        (cr_album[0].cr_album_purchaseds.map((purchase) => ({
          id: purchase.recipient as Address,
          purchaseTimestamp:
            "purchased_at_timestamp" in purchase
              ? purchase.purchased_at_timestamp
              : fallbackDate,
        })) as { id: Address; purchaseTimestamp: Date }[]) ?? [],
    ) ?? [];
  supporterIdsWithPurchaseTimestamp.push(
    ...releaseSupportersWithPurchaseTimestamp,
  );

  // for releases of type Single, get the supporters from the cr_token
  if (release.type === RELEASE_TYPE.SINGLE) {
    const singleReleaseCrTrackSupportersWithPurchaseTimestamp =
      tracks?.[0]?.track.cr_token?.[0]?.cr_token_purchaseds.map((purchase) => ({
        id: purchase.recipient as Address,
        purchaseTimestamp:
          "purchased_at_timestamp" in purchase
            ? purchase.purchased_at_timestamp
            : fallbackDate,
      })) ?? [];
    supporterIdsWithPurchaseTimestamp.push(
      ...singleReleaseCrTrackSupportersWithPurchaseTimestamp,
    );
  }
  return filterDuplicateSupportersWithPurchaseTimestamp(
    supporterIdsWithPurchaseTimestamp,
  );
};

export const getReleasesSupportersIdsWithEarliestPurchaseTimestamp = (
  releases: ReleaseWithSupporters[],
) => {
  const allSupportersWithPurchaseTimestamp: {
    id: Address;
    purchaseTimestamp: Date;
  }[] = [];
  for (const release of releases) {
    const releaseSupportersWithPurchaseTimestamp =
      getReleaseSupporterIdsWithEarliestPurchaseTimestamp(release);
    allSupportersWithPurchaseTimestamp.push(
      ...releaseSupportersWithPurchaseTimestamp,
    );
  }

  const earliestSupport = new Map<Address, Date>();
  for (const p of allSupportersWithPurchaseTimestamp) {
    const existing = earliestSupport.get(p.id);
    if (!existing || p.purchaseTimestamp < existing) {
      earliestSupport.set(p.id, p.purchaseTimestamp);
    }
  }
  return Array.from(earliestSupport, ([id, purchaseTimestamp]) => ({
    id,
    purchaseTimestamp,
  }));
};

export const getReleasesSupportersIds = (releases: ReleaseWithSupporters[]) => {
  const allSupporterIds: Address[] = [];

  for (const release of releases) {
    const releaseSupporterIds = getReleaseSupportersIds(release);
    allSupporterIds.push(...releaseSupporterIds);
  }
  // remove dupplicates final array
  return allSupporterIds.filter(
    (id, index) => allSupporterIds.indexOf(id) === index,
  );
};

export const getReleasesReferrerIds = (releases: DashboardRelease[]) => {
  const allReferrerIds: Address[] = [];

  for (const release of releases) {
    const releaseReferrerIds = getReleaseReferrerIds(release);
    allReferrerIds.push(...releaseReferrerIds);
  }
  // remove dupplicates final array
  return allReferrerIds.filter(
    (id, index) => allReferrerIds.indexOf(id) === index,
  );
};

export const getCrTrackSupporterIds = (track: CrTrackWithSupporters) => {
  const { release } = track;
  const supporterIds: Address[] = [];

  const crTokenSupportersIds =
    track.cr_token?.[0].cr_token_purchaseds.map(
      ({ recipient }) => recipient as Address,
    ) ?? [];
  supporterIds.push(...crTokenSupportersIds);

  // Include supporters that purchased the entire release
  if (release?.[0]) {
    // @ts-ignore — TS expects artwork_uri, release_collaborators, tracks, & creator name/handle, but they aren't needed
    const releaseSupportersIds = getReleaseSupportersIds(release[0]);
    supporterIds.push(...releaseSupportersIds);
  }

  const archivedReleaseSupporterIds =
    ((track as DashboardTrack).cr_album_archived?.[0]?.cr_album_purchaseds.map(
      (x) => x.recipient,
    ) as Address[]) || [];
  supporterIds.push(...archivedReleaseSupporterIds);

  return filterDuplicateSupporters(supporterIds);
};

const getLegacyTrackSupporterIds = (track: LegacyTrackWithSupporters) =>
  Array.from(
    new Set(
      track.token[0].cosign_tokens[0].cosigners.map(
        ({ address }: { address: Address }) => address.toLowerCase(),
      ),
    ),
  ) as Address[];

const getTrackReferrerIds = (track: DashboardTrack, isCrTrack: boolean) => {
  if (!isCrTrack) return [];
  const referrerIds: Address[] = [];

  const crTokenReferrerIds =
    track.cr_token?.[0]?.cr_token_purchaseds.map(
      ({ referral0 }) => referral0 as Address,
    ) ?? [];
  referrerIds.push(...crTokenReferrerIds);

  const archievedReleaseReferrerIds =
    ((track as DashboardTrack).cr_album_archived?.[0]?.cr_album_purchaseds.map(
      (x) => x.referral0,
    ) as Address[]) || [];
  referrerIds.push(...archievedReleaseReferrerIds);

  return filterDuplicateSupporters(referrerIds);
};

const getTrackSupporterIds = (
  track: TrackWithSupporters,
  isCrTrack: boolean,
) =>
  isCrTrack
    ? getCrTrackSupporterIds(track as CrTrackWithSupporters)
    : getLegacyTrackSupporterIds(track as LegacyTrackWithSupporters);

export const getRecordSupporterIds = (
  record: RecordPageRecord | DashboardRecord,
) => {
  const { release, track } = record;
  const supporters = [];

  if (release) {
    supporters.push(...getReleaseSupportersIds(release));
  }
  if (track) {
    const isCrTrack = getIsCrTrack(track);
    supporters.push(...getTrackSupporterIds(track, isCrTrack));
  }

  return Array.from(new Set(supporters)) as Address[];
};

export const getTotalSupportersText = (totalSupporters: number) => {
  if (totalSupporters === 1) return "1 supporter";
  return `${totalSupporters} supporters`;
};
