// Hooks
import { useContext, useMemo } from "react";

// Context
import { MusicPlayerContext } from "@/store/MusicPlayerContext";

// Types
import type { PlayableTrack, PlayableTrackHasura } from "@/types/selectors";

type UseMusicPlayerProps = {
  track?: PlayableTrack;
  queue: PlayableTrack[];
  lazilyFetchReleaseTracks?: boolean;
  isSingleTrack?: boolean;
};

export const useMusicPlayer = ({
  track,
  queue,
  lazilyFetchReleaseTracks = true,
  isSingleTrack = false, // when a toggle is only responsible for 1 track's playback (e.g TrackItem in Release Page)
}: UseMusicPlayerProps) => {
  const { player, togglePlaying, updateQueue, updateTimeElapsed } =
    useContext(MusicPlayerContext);

  const {
    playing: playerIsPlaying,
    loading,
    track: playerTrack,
    timeElapsed,
  } = player;

  const thisTrackIsQueued = useMemo(
    () => playerTrack?.id === track?.id,
    [playerTrack, track],
  );

  const currentTrack = playerTrack as PlayableTrackHasura;
  const currentReleaseId = currentTrack?.release?.[0]?.id;
  const currentTrackId = currentTrack?.id;
  const thisReleaseIsPlaying = useMemo(
    () =>
      (track as PlayableTrackHasura)?.id === currentTrackId || // for legacy tracks
      (currentReleaseId &&
        (track as PlayableTrackHasura)?.release?.[0]?.id === currentReleaseId), // for cr tracks
    [currentTrackId, currentReleaseId, track],
  );

  const playing = useMemo(
    () =>
      isSingleTrack
        ? playerIsPlaying && thisTrackIsQueued
        : playerIsPlaying && thisReleaseIsPlaying,
    [isSingleTrack, playerIsPlaying, thisTrackIsQueued, thisReleaseIsPlaying],
  );

  const itemIsLoading = useMemo(
    () => loading && thisTrackIsQueued,
    [loading, thisTrackIsQueued],
  );

  /**
   * key cases to handle
   *   Release page:
   *   - toggling via artwork toggle (should always toggle playback if the release is playing)
   *   - clicking on a new track within a release page should updateQueue (in this case isSingleTrack will be true)
   *   Grid:
   *   - toggling a new grid item (i.e. isReleaseIsPlaying=false) should updateQueue
   *   - toggling a grid item that is already playing (i.e. isReleaseIsPlaying=true) should toggle playback
   * */
  const handlePlayPauseToggle = () => {
    if (
      playing ||
      thisTrackIsQueued ||
      (playerTrack &&
        thisReleaseIsPlaying &&
        (playerTrack?.id === track?.id || !isSingleTrack))
    ) {
      togglePlaying();
    } else {
      const newIndex = queue.findIndex((qTrack) => qTrack.id === track?.id);
      updateQueue(newIndex, queue, lazilyFetchReleaseTracks);
    }
  };

  return {
    playing,
    playerIsPlaying,
    loading,
    itemIsLoading,
    timeElapsed,
    playerTrack,
    isThisTrack: thisTrackIsQueued,
    thisReleaseIsPlaying,
    handlePlayPauseToggle,
    togglePlaying,
    updateQueue,
    updateTimeElapsed,
  };
};
