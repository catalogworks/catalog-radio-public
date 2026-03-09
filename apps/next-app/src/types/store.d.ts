import type { Dispatch, SetStateAction } from "react";
import type { CheckoutData, RecentlyPlayedTrack } from "./selectors";
import type {
  ExportedBuffer,
  ExportedClick,
  ExportedParameter,
  ExportedPatch,
} from "./zen";

type MusicPlayer = {
  track: Tracks;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  playlist: any;
  i: number;
  queue: Tracks[];
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  error: any;
  loading: boolean;
  muted: boolean;
  playing: boolean;
  timeElapsed: number;
  duration: number;
  volume: number;
  prevVolume: number;
  repeat: boolean;
  lazilyFetchReleaseTracks: boolean;
};

export type MusicPlayerContextType = {
  checkoutData: CheckoutData | null;
  playLimitTrack: Tracks | null;
  isCheckoutDialogOpen: boolean;
  isPlayLimitDialogOpen: boolean;
  howl: Howl | null;
  player: MusicPlayer;
  setPlayer: React.Dispatch<SetStateAction<MusicPlayer>>;
  toggleMute: () => void;
  togglePlaying: () => void;
  toggleRepeat: () => void;
  updateQueue: (
    i: number,
    queue: Tracks[] = player.queue,
    lazilyFetchReleaseTracks = true,
  ) => void;
  updateVolume: (volume: number) => void;
  updateTimeElapsed: (timeElapsed: number) => void;
  updatePlayerWithTrack: (
    track: Tracks,
    lazilyLoadReleaseTracks: boolean,
  ) => void;
  nextButtonClick: () => void;
  prevButtonClick: () => void;
  stopHowler: () => void;
  setCheckoutData: Dispatch<SetStateAction<CheckoutData | null>>;
  setIsCheckoutDialogOpen: Dispatch<SetStateAction<boolean>>;
  setIsPlayLimitDialogOpen: Dispatch<SetStateAction<boolean>>;
  playLimitloginAndCheckout: () => void;
  setPlayLimitSupportButtonClickedRef: (value: boolean) => void;
  recentlyPlayedTracks: RecentlyPlayedTrack[];
  loadingRecentlyPlayed: boolean;
  setParameter: (
    param: ExportedParameter | ExportedBuffer | ExportedClick,
    value: number,
    x?: AudioWorkletNode,
    time?: number,
  ) => void;
  workletNode: React.RefObject<AudioWorkletNode | null>;
  patch: ExportedPatch | null;
  handleEndingTrack: () => void;
  seekPoint: React.MutableRefObject<number>;
  playbackPosition: React.MutableRefObject<number>;
  playbackPositionOffset: React.MutableRefObject<number>;
  loadNewTrackScheduled: React.MutableRefObject<boolean>;
  setPlaybackRateSmoothness: (x: number, time?: number) => void;
  setPlaybackRate: (x: number, time?: number) => void;
  updateParameterFromCache: (
    name: string,
    value: number,
    time?: number,
  ) => void;
  isTapeFxEnabled: boolean;
  isTapeFxScrubEnabled: boolean;
};
