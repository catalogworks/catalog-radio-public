// Types
import type {
  CollectedCrAlbum,
  CollectedCrToken,
  CollectedLegacyTrack,
  CollectionItem,
} from "@/types/selectors";
import type { Address } from "viem";
import { ProfileNavigationTabs } from "@/types/profile";
const { RELEASES, COLLECTION } = ProfileNavigationTabs;

export const sortCrCollectionByDatePurchased = ({
  owned_cr_albums,
  owned_cr_tokens,
}: {
  owned_cr_albums?: CollectedCrAlbum[];
  owned_cr_tokens?: CollectedCrToken[];
}) => {
  const collection = [...(owned_cr_albums ?? []), ...(owned_cr_tokens ?? [])];
  return collection.sort((a, b) => {
    const timestampA = a.purchased_at_timestamp ?? "0";
    const timestampB = b.purchased_at_timestamp ?? "0";
    return timestampB.localeCompare(timestampA);
  });
};

const getLegacyTrackCollectedAtBlockNumber = (
  track: CollectedLegacyTrack,
  owner: Address,
): number => {
  const event = track?.token[0].token_transfer_events.find(
    (transferEvent) => transferEvent.to?.toLowerCase() === owner,
  );
  return event ? Number(event.block_number) : 0;
};

export const sortLegacyTracksByDateCollected = (
  tracks: CollectedLegacyTrack[],
  owner: Address,
) =>
  tracks.sort(
    (t1, t2) =>
      getLegacyTrackCollectedAtBlockNumber(t2, owner) -
      getLegacyTrackCollectedAtBlockNumber(t1, owner),
  );

export const combineCollection = (
  sortedCrCollection: (CollectedCrAlbum | CollectedCrToken)[],
  sortedLegacyTracks: CollectedLegacyTrack[],
  sortedCosignTracks: CollectedLegacyTrack[],
) => {
  const collection: CollectionItem[] = [];

  for (const item of sortedCrCollection) {
    if ("cr_album" in item && item.cr_album?.releases?.release) {
      collection.push(item.cr_album.releases?.release);
    } else if ("cr_token" in item && item.cr_token?.track) {
      collection.push(item.cr_token.track);
    }
  }

  for (const track of sortedLegacyTracks) {
    if (track) collection.push(track);
  }

  for (const track of sortedCosignTracks) {
    if (track) collection.push(track);
  }

  return collection.filter(
    (item, index, self) => index === self.findIndex((t) => t?.id === item?.id),
  );
};

export const getTab = (
  searchParams: URLSearchParams | { tab?: ProfileNavigationTabs },
  isArtistOrLabel: boolean,
  hasReleases: boolean,
): ProfileNavigationTabs => {
  if (!hasReleases) {
    return COLLECTION;
  }
  const tab =
    searchParams instanceof URLSearchParams
      ? (searchParams.get("tab") as ProfileNavigationTabs)
      : searchParams.tab;
  return isArtistOrLabel ? tab || RELEASES : COLLECTION;
};
