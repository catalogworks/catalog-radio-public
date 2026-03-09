"use client";

// Hooks
import {
  createContext,
  useState,
  useEffect,
  useRef,
  useContext,
  useCallback,
} from "react";
import { useTapeParameters } from "@/hooks/useTapeParameters";
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";
import { useTapePlayback } from "@/hooks/useTapePlayback";
import { useZenAudio } from "@/hooks/useZenAudio";
import { useIsSafari } from "@/hooks/useIsSafari";
import { useLogin } from "@privy-io/react-auth";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "./UserContext";

// Constants
import {
  DEFAULT_MUSIC_PLAYER,
  LOAD_FAILED_ERR,
  INIT_HOWL,
  PLAY_FAILED_ERR,
} from "@/constants/player";
import { PLAY_LIMIT_REACHED, PLAYBACK_STARTED } from "@/constants/mixpanel";
import { IS_TAPE_FX_SCRUB_ENABLED } from "@/constants/env";
import { EXITED_AUTH_FLOW } from "@/constants/errors";

// Utils
import {
  didUserSupportRecord,
  incrementTrackPlayCount,
  isPlayLimitReached,
} from "@/utils/musicPlayer";

import { flattenPlayableTrack, getTrackCreator } from "@/utils/selectors/track";
import { recordPlayCount, updateTrackPlayDuration } from "@/actions/playCount";
import { getRecentlyPlayed } from "@/utils/api/recentlyPlayed";
import { getPlayableReleaseById } from "@/utils/api/releases";
import { trackClientEvent } from "@/utils/events/client";
import { Howl, Howler } from "@catalogworks/howler";
import { getChainIdForEnv } from "@/utils/chains";

// Types
import type {
  CheckoutData,
  PlayableTrack,
  PlayableTrackHasura,
  RecentlyPlayedTrack,
} from "@/types/selectors";
import type { MusicPlayer, MusicPlayerContextType } from "@/types/store";

export const MusicPlayerContext = createContext({} as MusicPlayerContextType);

// Returns the player volume cached in localStorage
const getStoredVolume = () => {
  if (typeof window === "undefined") return undefined;
  const volume = window.localStorage.getItem("volume");
  return volume ? Number.parseFloat(volume) : null;
};

const initialVolume = getStoredVolume() ?? 0.8;

export const MusicPlayerProvider = ({
  children,
}: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const isSafari = useIsSafari();
  const isMobile = useIsMobileDevice();
  const isTapeFxEnabled = !isMobile && !isSafari;
  const isTapeFxScrubEnabled = isMobile ? false : IS_TAPE_FX_SCRUB_ENABLED;

  const [player, setPlayer] = useState<MusicPlayer>({
    ...DEFAULT_MUSIC_PLAYER,
    volume: initialVolume,
    prevVolume: initialVolume,
  });
  const [howl, setHowl] = useState<Howl | null>(new Howl(INIT_HOWL));
  const [mutedVolume, setMutedVolume] = useState(0);

  // Play limits
  const isFirstPlayRef = useRef(true);
  const hasIncrementedPlayCountRef = useRef(false);
  const [, setContinuousPlaybackTime] = useState(0);
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [playLimitTrack, setPlayLimitTrack] =
    useState<PlayableTrackHasura | null>(null);

  const [isCheckoutDialogOpen, setIsCheckoutDialogOpen] = useState(false);
  const [isPlayLimitDialogOpen, setIsPlayLimitDialogOpen] = useState(false);

  const needsInitialPlay = useRef(false);

  const {
    patch,
    workletNode,
    setParameter,
    updateWorkletVolume,
    initializeWorklet,
  } = useZenAudio(howl, initialVolume, isTapeFxEnabled);

  const patchRef = useRef(patch);

  const {
    setPlaybackRateSmoothness,
    setPlaybackRate,
    updateParameterFromCache,
  } = useTapeParameters(patchRef, setParameter);

  const {
    seekPoint,
    playbackPosition,
    playbackPositionOffset,
    storedPlaybackPosition,
    loadNewTrackScheduled,
    tapePlay,
    handleTapePause,
    resetTapeRecordingBuffer,
    clearScrubStateVariables,
    clearSmoothPlayback,
  } = useTapePlayback(
    howl,
    updateParameterFromCache,
    isTapeFxEnabled,
    isTapeFxScrubEnabled,
  );

  const [recentlyPlayedTracks, setRecentlyPlayedTracks] = useState<
    RecentlyPlayedTrack[]
  >([]);
  const [loadingRecentlyPlayed, setLoadingRecentlyPlayed] = useState(true);

  const lastTrackPlayInsert = useRef<{
    trackId: string;
    insertId: string;
    listenerId?: string;
    jwt?: string;
    duration?: number;
  } | null>(null);

  useEffect(() => {
    patchRef.current = patch;
  }, [patch]);

  const {
    userIsLoading,
    user,
    jwt,
    trackCollection,
    releaseCollection,
    setUserIsLoading,
  } = useUser();
  const jwtUsedForRecentlyPlayed = useRef<string | null>(null);

  const { i, queue, lazilyFetchReleaseTracks } = player;

  const queueRef = useRef(queue);

  // * INIT FUNCTIONS * //
  // Set the initial volume for the player, using the cached value if available
  useEffect(() => {
    if (!isTapeFxEnabled && Howler) Howler.volume(initialVolume);
  }, [isTapeFxEnabled]);

  const currentTrack = useRef<PlayableTrack | null>(null);

  // Update the player with the new track/queue whenever the index or queue changes
  useEffect(() => {
    // when we update the queue with remaining release tracks, this useEffect
    // gets triggered, so first check that this is a new track.
    if (queue[i]?.id !== currentTrack.current?.id) {
      queueRef.current = queue;
      updatePlayerWithNextTrack(i, queue, lazilyFetchReleaseTracks);
    }
    currentTrack.current = queue[i];
  }, [i, queue, lazilyFetchReleaseTracks]);

  // Fetch recently played tracks once user info has loaded
  useEffect(() => {
    if (!jwt || jwtUsedForRecentlyPlayed.current === jwt) {
      setRecentlyPlayedTracks([]);
      return;
    }
    jwtUsedForRecentlyPlayed.current = jwt;
    setLoadingRecentlyPlayed(true);
    getRecentlyPlayed(jwt).then((res) => {
      if (res.results && !res.error) {
        setRecentlyPlayedTracks(res.results);
      }
      setLoadingRecentlyPlayed(false);
    });
  }, [jwt]);

  // Once we've determined user is not logged in, we stop loading recently played
  useEffect(() => {
    if (!userIsLoading && !jwt) {
      setLoadingRecentlyPlayed(false);
    }
  }, [userIsLoading, jwt]);

  /**
   * Fetches the remaining tracks of a lazily loaded release and updates
   * the queue to include these tracks.
   */
  const fetchReleaseTracksAndUpdateQueue = async (
    track: PlayableTrackHasura,
  ) => {
    const queue = queueRef.current as PlayableTrackHasura[];
    const releaseId = track.release?.[0]?.id;
    const trackIndex = queue.indexOf(track);

    if (!releaseId || trackIndex === -1) return;

    const nextTrack = queue[trackIndex + 1];
    const prevTrack = queue[trackIndex - 1];
    const prevTrackReleaseId = prevTrack?.release?.[0]?.id;
    const isSameReleaseAsPrevTrack = prevTrackReleaseId === releaseId;

    // check if we've already lazily fetched this release
    if (isSameReleaseAsPrevTrack) {
      // TODO - handle case where there's 2 grid items referring to the same release (e.g. feed)
      return;
    }

    // only fetch if next track is NOT from this release -- i.e. we haven't
    // fetched the release tracks for this release yet
    if (!nextTrack || nextTrack?.release?.[0]?.id !== releaseId) {
      // splice the remaining tracks into the queue, at the correct position
      const { results, error } = await getPlayableReleaseById(releaseId);
      if (results) {
        const releaseTracks = [
          track,
          ...results.tracks.map((x) => x.track).slice(1),
        ];
        const newQueue = [
          ...queue.slice(0, trackIndex),
          ...releaseTracks,
          ...queue.slice(trackIndex + 1),
        ];
        queueRef.current = newQueue;
        setPlayer((prev) => ({ ...prev, queue: newQueue }));
      } else if (error) {
        console.error(
          "Failed to load remaining tracks for releaseId=",
          releaseId,
        );
      }
    }
  };

  // ********** UTILS ********** //
  const shouldSkipTrack = useCallback(
    (track: PlayableTrackHasura) => {
      const isNotPlayable =
        !track.is_playable &&
        !didUserSupportRecord({ track, trackCollection, releaseCollection });

      const hasReachedPlayLimit = isPlayLimitReached(
        track,
        user?.id,
        trackCollection,
        releaseCollection,
      );

      return {
        skip: isNotPlayable || hasReachedPlayLimit,
        showPlayLimit: hasReachedPlayLimit,
      };
    },
    [trackCollection, releaseCollection, user?.id],
  );

  // ****** EXPORTED FUNCTIONS ****** //
  const updatePlayerWithTrack = (
    track: PlayableTrackHasura,
    lazilyFetchReleaseTracks: boolean,
  ) => {
    const { skip, showPlayLimit } = shouldSkipTrack(track);

    if (skip) {
      if (showPlayLimit) handlePlayLimitReached(track);
      return nextButtonClick();
    }

    // add to recently played (if it does not already exist there)
    setRecentlyPlayedTracks((prev) =>
      prev.some((p) => p.id === track.id) ? prev : [track, ...prev].slice(0, 5),
    );

    if (track.artist?.id && track.id) {
      // store in track_plays datastore
      recordPlayCount(
        track.id,
        track.release?.[0]?.id,
        track.artist.id,
        getChainIdForEnv(),
        user?.id,
        jwt,
      ).then((res) => {
        if (res.insertId !== undefined) {
          lastTrackPlayInsert.current = {
            trackId: track.id,
            listenerId: user?.id,
            jwt: jwt,
            insertId: res.insertId,
          };
          // Invalidate "what people are listening to" query to refresh with the new listen
          queryClient.invalidateQueries({
            queryKey: ["what-people-are-listening-to"],
          });
        }
      });
    }

    loadAudio(track);

    setPlayer((prevState) => ({
      ...prevState,
      track,
      timeElapsed: 0,
      loading: true,
      error: null, // Clear any previous errors
    }));

    if (lazilyFetchReleaseTracks) fetchReleaseTracksAndUpdateQueue(track);
  };

  const nextButtonClick = () => {
    // Skip to the next playable track
    let newIndex = i;
    do {
      newIndex++;
      if (newIndex >= queue.length) return resetPlayer();
    } while (shouldSkipTrack(queue[newIndex]).skip);

    loadNewTrackScheduled.current = true;
    setPlayer((prevState) => ({ ...prevState, i: newIndex }));
  };

  const prevButtonClick = () => {
    const { timeElapsed } = player;

    // If they're at the beginning of the queue
    if (timeElapsed > 3 || !i) return updateTimeElapsed(0);
    const newIndex = decrementIndex(i);

    loadNewTrackScheduled.current = true;
    setPlayer({ ...player, i: newIndex });
  };

  const resetPlayer = () => {
    if (howl) howl.stop();
    setPlayer({
      ...DEFAULT_MUSIC_PLAYER,
      volume: player.volume,
      prevVolume: player.prevVolume,
      muted: player.muted,
    });
  };

  const updateQueue = (
    index: number,
    newQueue: PlayableTrackHasura[] = player.queue,
    lazilyFetchReleaseTracks = true,
  ) => {
    // if (safariInitialPlay) {
    //   updatePlayerWithNextTrack(index, newQueue)
    //   setSafariInitialPlay(false)
    // }
    setPlayer((prev) => ({
      ...prev,
      queue: newQueue,
      i: index,
      lazilyFetchReleaseTracks,
    }));
  };

  const updateTimeElapsed = useCallback(
    (timeElapsed: number) => {
      const time = Math.round(timeElapsed);
      if (isTapeFxScrubEnabled) {
        resetTapeRecordingBuffer();
      }
      if (howl && !howl.playing() && player.playing) {
        // @ts-ignore
        howl._sounds.length ? howl.play(howl._sounds[0]._id) : howl.play();
        if (isTapeFxScrubEnabled) {
          setTimeout(() => {
            howl.seek(time);
          }, 100);
        }
      } else {
        if (howl) howl.seek(time);
      }
      setPlayer((prevPlayer) => ({ ...prevPlayer, timeElapsed: time }));
      playbackPosition.current = 0;
      seekPoint.current = timeElapsed;
    },
    [player, isTapeFxScrubEnabled],
  );

  const togglePlaying = useCallback(() => {
    if (player.loading) return;

    if (player.playing) {
      if (isTapeFxEnabled) {
        handleTapePause();
        setPlayer((prevState) => ({ ...prevState, playing: false }));
        setTimeout(() => {
          // we need howler to keep playing for 250ms for the tape wind down
          if (howl) howl.pause();
        }, 300);
      } else {
        if (howl) howl.pause();
      }
    } else {
      // check if howl has multiple sounds (meaning track has been looped)
      if (howl)
        // @ts-ignore
        howl._sounds.length ? howl.play(howl._sounds[0]._id) : howl.play();
    }
  }, [howl, player, isTapeFxEnabled, handleTapePause]);

  const toggleMute = () => {
    setPlayer((prevState) => {
      const newMuteStatus = !prevState.muted;
      let newVolume = prevState.volume;

      if (newMuteStatus) {
        // Muting: Save current volume and set volume to 0
        setMutedVolume(prevState.volume); // Save current volume
        newVolume = 0;
      } else {
        // Unmuting: Restore volume from mutedVolume
        newVolume = mutedVolume; // Restore saved volume
      }

      return {
        ...prevState,
        muted: newMuteStatus,
        volume: newVolume,
      };
    });
  };

  // Sync volume/mute state with Howler & howl instances
  useEffect(() => {
    if (isTapeFxEnabled) {
      updateWorkletVolume(player.muted ? 0 : player.volume);
    } else {
      Howler.mute(player.muted);
      Howler.volume(player.muted ? 0 : player.volume);

      if (howl) {
        howl.mute(player.muted);
        howl.volume(player.muted ? 0 : player.volume);
      }
    }
  }, [player.muted, player.volume, howl, isTapeFxEnabled, updateWorkletVolume]);

  const updateVolume = (volume: number) => {
    // Determine if the new volume means we should mute or not
    const newMutedStatus = volume === 0;

    if (isTapeFxEnabled) {
      updateWorkletVolume(volume);
    } else {
      Howler.mute(newMutedStatus);
      Howler.volume(volume);
    }

    setMutedVolume(!volume ? 0.2 : volume);
    localStorage.setItem("volume", volume.toString());

    // Update the player state with the new volume and mute status
    setPlayer((prevState) => ({
      ...prevState,
      volume,
      prevVolume: volume,
      muted: newMutedStatus,
    }));
  };

  const stopHowler = () => {
    if (howl?.playing()) {
      howl.stop();
      Howler.unload();
    }
  };

  // * LOCAL HELPER FUNCTIONS * //
  const decrementIndex = (index: number) => {
    return Math.max(0, index - 1);
  };

  // When a play limit is reached, open the play limit dialog and track the event
  const handlePlayLimitReached = (track: PlayableTrackHasura) => {
    setPlayLimitTrack(track);
    setIsPlayLimitDialogOpen(true);
    const { creator, collaborators } = flattenPlayableTrack(track);
    trackClientEvent(PLAY_LIMIT_REACHED, {
      track,
      creator,
      collaborators,
      limit: creator.playLimit,
    });
  };

  const supportButtonClickedRef = useRef(false);

  const setPlayLimitSupportButtonClickedRef = (value: boolean) => {
    supportButtonClickedRef.current = value;
  };

  const { login: playLimitloginAndCheckout } = useLogin({
    onComplete: () => {
      if (supportButtonClickedRef.current && playLimitTrack) {
        setCheckoutData({ track: playLimitTrack });
        setIsCheckoutDialogOpen(true);
        supportButtonClickedRef.current = false;
      }
    },
    onError: (error) => {
      if (error !== EXITED_AUTH_FLOW) console.error(error);
      setUserIsLoading(false);
    },
  });

  const loadAudio = async (track: PlayableTrackHasura) => {
    clearSmoothPlayback();

    seekPoint.current = 0;

    const { audioSrc } = flattenPlayableTrack(track);
    const previousLoopState = howl?.loop();
    howl?.unload();
    setPlayer((prevState) => ({ ...prevState, loading: true }));

    // we must route through a proxy to force CORS headers (required for streaming)
    // TODO: add proxyAudioSrc to selectors
    const splitted = audioSrc.split("/");
    const hash = splitted[splitted.length - 1];
    const type = audioSrc.includes("ipfs/") ? "ipfs" : "arweave";
    const proxySrc = `/api/audio/proxy?type=${type}&hash=${hash}`;

    const newHowl = new Howl({
      src: isTapeFxEnabled ? proxySrc : audioSrc,
      format: ["mp3"],
      html5: true,
      loop: previousLoopState,
      onload: () => handleLoad(newHowl),
      onplay: () => handlePlay(newHowl),
    });
    setHowl(newHowl);
    playbackPosition.current = 0;

    if (!patchRef.current && isTapeFxEnabled) {
      await initializeWorklet(newHowl);
      setTimeout(() => {
        // if howler began playing before we are ready we need to restart
        if (needsInitialPlay.current) {
          if (howl) howl.seek(0);
          resetTapeRecordingBuffer();
          tapePlay(true, 0);
        }
      }, 50);
    }
  };

  const updatePlayerWithNextTrack = (
    index: number,
    newQueue: PlayableTrackHasura[],
    lazilyFetchReleaseTracks: boolean,
  ) => {
    if (howl) updatePlaybackDuration(howl.seek());
    const newTrack = newQueue[index];
    if (newTrack) updatePlayerWithTrack(newTrack, lazilyFetchReleaseTracks);
  };

  const toggleRepeat = () => {
    const isRepeatActive = !player.repeat;
    if (howl) howl.loop(isRepeatActive);
    setPlayer({ ...player, repeat: isRepeatActive });
  };

  // * HOWLER EVENT LISTENER TRIGGERS * //
  const handleLoad = (howl: Howl) => {
    loadNewTrackScheduled.current = false;
    if (howl) {
      setPlayer((prevState) => ({
        ...prevState,
        duration: howl.duration(),
        loading: false,
      }));
      // @ts-ignore
      howl.play(howl._sounds[0]._id);
    }
  };

  const handlePlay = (howl: Howl) => {
    // Track playback event for first play
    if (isFirstPlayRef.current && player.track) {
      const { track } = player;
      const collaborators = track.collaborators;
      const creator = getTrackCreator(track);
      trackClientEvent(PLAYBACK_STARTED, {
        track,
        creator,
        collaborators,
      });
      isFirstPlayRef.current = false;
    }

    if (!patchRef.current) {
      needsInitialPlay.current = true;
    } else {
      resetTapeRecordingBuffer(0);
      tapePlay(true);
    }
    playbackPositionOffset.current += storedPlaybackPosition.current;

    if (howl)
      setPlayer((prevState) => ({
        ...prevState,
        playing: true,
        repeat: howl.loop(),
        loading: false,
      }));
  };

  const handlePause = () => {
    if (howl) {
      updatePlaybackDuration(howl.seek());
      setPlayer((prevState) => ({
        ...prevState,
        playing: false,
        repeat: howl.loop(),
        loading: false,
      }));
    }
  };

  const handleStop = () => {
    setPlayer((prevState) => ({
      ...prevState,
      playing: false,
      loading: false,
    }));
    Howler.unload();
  };

  const handleLoadError = (e: Error) => {
    console.warn("audio stalled 😪⏳");
    console.error("handleLoadError", e);
    setPlayer((prevState) => ({
      ...prevState,
      loading: true,
      error: LOAD_FAILED_ERR,
    }));
  };

  const handlePlayError = (err: unknown) => {
    console.error("Something went wrong with the audio 🤷", { err });
    setPlayer((prevState) => ({ ...prevState, error: PLAY_FAILED_ERR }));
  };

  const updatePlaybackDuration = useCallback(
    (duration: number) => {
      if (lastTrackPlayInsert.current) {
        const {
          duration: lastDurationRecorded,
          insertId,
          trackId,
          listenerId,
          jwt,
        } = lastTrackPlayInsert.current;
        if (
          lastDurationRecorded === undefined ||
          lastDurationRecorded < duration
        ) {
          updateTrackPlayDuration(insertId, duration, trackId, listenerId, jwt);
          lastTrackPlayInsert.current.duration = duration;
        }
      }
    },
    [lastTrackPlayInsert],
  );

  const handleEndingTrack = async () => {
    incrementPlayCount();

    const currentTrack = queue[i];
    updatePlaybackDuration(currentTrack.duration);

    clearScrubStateVariables();

    // Restart the track if looping is enabled
    if (howl?.loop()) {
      howl.seek(0);
      howl.play();
    } else {
      const nextIndex = i + 1;

      // Check if there's another track in the queue
      if (nextIndex < queue.length) {
        const nextTrack = queue[nextIndex];

        const playLimitReached = isPlayLimitReached(
          nextTrack,
          user?.id,
          trackCollection,
          releaseCollection,
        );

        // if they've hit the play limit, skip
        if (playLimitReached) handlePlayLimitReached(nextTrack);
        nextButtonClick();
      } else {
        resetPlayer(); // If there's no more tracks in the queue, reset the player
      }
    }
  };

  // * HOWLER EVENT LISTENERS * //
  useEffect(() => {
    if (!howl) return;
    if (!isTapeFxScrubEnabled) {
      howl.on("pause", handlePause);
    }
    howl.on("stop", handleStop);
    // @ts-ignore
    howl.on("loaderror", handleLoadError);
    howl.on("playerror", handlePlayError);

    if (!isTapeFxScrubEnabled) {
      howl.on("end", handleEndingTrack);
    }

    return () => {
      howl.off("pause", handlePause);
      howl.off("stop", handleStop);
      // @ts-ignore
      howl.off("loaderror", handleLoadError);
      howl.off("playerror", handlePlayError);
      howl.off("end", handleEndingTrack);
    };
  }, [
    isTapeFxScrubEnabled,
    howl,
    // TODO - we can probably memoize these dependencies
    // biome-ignore lint/correctness/useExhaustiveDependencies:
    handlePause,
    // biome-ignore lint/correctness/useExhaustiveDependencies:
    handleStop,
    // biome-ignore lint/correctness/useExhaustiveDependencies:
    handleLoadError,
    // biome-ignore lint/correctness/useExhaustiveDependencies:
    handlePlayError,
    // biome-ignore lint/correctness/useExhaustiveDependencies:
    handleEndingTrack,
  ]);

  // Increment track play count after 30 seconds of continuous playback
  // biome-ignore lint/correctness/useExhaustiveDependencies: player.track is included to reset the timer when the track changes
  useEffect(() => {
    let interval: number;
    const { playing, loading } = player;
    if (playing && !loading && !hasIncrementedPlayCountRef.current) {
      interval = window.setInterval(() => {
        setContinuousPlaybackTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= 30 && !hasIncrementedPlayCountRef.current) {
            incrementPlayCount();
            updatePlaybackDuration(newTime);
            hasIncrementedPlayCountRef.current = true;
            clearInterval(interval);
          }
          return newTime;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [player.playing, player.loading, player.track]);

  // When the track changes, reset the continuous playback time and hasIncrementedPlayCount
  useEffect(() => {
    if (player.track) {
      setContinuousPlaybackTime(0);
      hasIncrementedPlayCountRef.current = false;
    }
  }, [player.track]);

  const incrementPlayCount = () => {
    const { track } = player;
    if (track && !hasIncrementedPlayCountRef.current) {
      incrementTrackPlayCount(track);
      hasIncrementedPlayCountRef.current = true;
    }
  };

  return (
    <MusicPlayerContext.Provider
      value={{
        checkoutData,
        playLimitTrack,
        isCheckoutDialogOpen,
        isPlayLimitDialogOpen,
        howl,
        player,
        setPlayer,
        toggleMute,
        togglePlaying,
        toggleRepeat,
        stopHowler,
        updateQueue,
        updateVolume,
        updateTimeElapsed,
        updatePlayerWithTrack,
        nextButtonClick,
        prevButtonClick,
        setCheckoutData,
        setIsCheckoutDialogOpen,
        setIsPlayLimitDialogOpen,
        playLimitloginAndCheckout,
        setPlayLimitSupportButtonClickedRef,
        recentlyPlayedTracks,
        loadingRecentlyPlayed,
        workletNode,
        setParameter,
        patch,
        handleEndingTrack,
        seekPoint,
        playbackPosition,
        playbackPositionOffset,
        loadNewTrackScheduled,
        setPlaybackRateSmoothness,
        setPlaybackRate,
        updateParameterFromCache,
        isTapeFxScrubEnabled,
        isTapeFxEnabled,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(MusicPlayerContext);
  if (!context)
    throw new Error("usePlayer() must be used within <MusicPlayerProvider>");
  return context;
};
