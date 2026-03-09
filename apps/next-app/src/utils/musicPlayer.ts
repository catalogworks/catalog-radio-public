// Utils
import { flattenPlayableTrack } from "./selectors/track";
import { trackClientEvent } from "./events/client";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

// Constants
import { PLAY_COUNT_INCREMENTED } from "@/constants/mixpanel";

// Types
import type {
  PlayableRelease,
  PlayableTrack,
  PlayableTrackHasura,
  QueueableItem,
} from "@/types/selectors";
import type { UUID } from "@/types/misc";
import type { Address } from "viem";

export const processQueueableItem = (
  item: QueueableItem,
  referralCode?: string | null,
) => {
  const queue: PlayableTrack[] = [];
  if ("tracks" in item) {
    // item is a release
    for (const { track } of item.tracks) {
      queue.push({
        ...track,
        referral_code: referralCode,
      });
    }
  } else {
    // item is a legacy track / CR single track release (passed as a track)
    queue.push({ ...item, referral_code: referralCode });
  }
  return queue;
};

export const createQueue = (
  items?: QueueableItem[],
  referralCode?: string | null,
) => {
  if (!items || !items.length) return [];

  const queue: PlayableTrack[] = [];

  for (const item of items) {
    if (!item) continue;
    queue.push(...processQueueableItem(item, referralCode));
  }

  return queue;
};

// Returns the play count for a track in localStorage, or 0 if not found
const getTrackPlayCount = (trackId: UUID, artistId: Address) => {
  const artistCounts = localStorage.getItem(`playCounts_${artistId}`);
  const counts = artistCounts ? JSON.parse(artistCounts) : null;
  return counts?.[trackId] ?? 0;
};

// Increments the play count for a track in localStorage
export const incrementTrackPlayCount = (track: PlayableTrack) => {
  const { id: trackId, creator, collaborators } = flattenPlayableTrack(track);
  const artistCounts = localStorage.getItem(`playCounts_${creator.id}`);
  const counts = artistCounts ? JSON.parse(artistCounts) : null;
  const plays = counts?.[trackId] ?? 0;
  const newArtistCounts = JSON.stringify({ ...counts, [trackId]: plays + 1 });
  localStorage.setItem(`playCounts_${creator.id}`, newArtistCounts);
  trackClientEvent(PLAY_COUNT_INCREMENTED, {
    track,
    creator,
    collaborators,
    plays,
  });
};

// returns true if the user purchased the track or release
export const didUserSupportRecord = ({
  track,
  release,
  trackCollection,
  releaseCollection,
}: {
  track?: PlayableTrack;
  release?: PlayableRelease | null;
  trackCollection?: Set<UUID>;
  releaseCollection?: Set<UUID>;
}) => {
  // Check if user owns the specific track
  if (trackCollection?.has(track?.id)) return true;

  // Check if user owns the release (for legacy tracks)
  // @ts-ignore - this gracefully handles legacy tracks where the release is undefined
  if (releaseCollection?.has(track?.release?.[0]?.id)) return true;

  // Check if user owns the release
  if (releaseCollection?.has(release?.id)) return true;

  // For single track releases, check if user owns that track
  // This allows users who bought a single to download it from the release page
  const firstTrack = release?.tracks?.[0]?.track;
  if (
    release?.type === RELEASE_TYPE.SINGLE &&
    firstTrack &&
    trackCollection?.has(firstTrack.id)
  ) {
    return true;
  }

  return false;
};

// Returns true if the user reached the playback limit for a track & hasn't purchased it (nor it's release)
// Exception: record creators/collaborators can play their own tracks
export const isPlayLimitReached = (
  track: PlayableTrackHasura,
  userId?: Address,
  trackCollection?: Set<UUID>,
  releaseCollection?: Set<UUID>,
) => {
  const { id: trackId, creator, collaborators } = flattenPlayableTrack(track);
  const { id: creatorId, playLimit } = creator;

  const userIsSupporter = didUserSupportRecord({
    track,
    trackCollection,
    releaseCollection,
  });
  const userIsArtist = creatorId === userId;
  const userIsCollaborator = collaborators?.some(
    ({ user }) => user.id === userId,
  );

  if (!playLimit || userIsArtist || userIsCollaborator || userIsSupporter) {
    return false;
  }

  const playCount = getTrackPlayCount(trackId, creatorId);
  return playCount >= playLimit;
};
