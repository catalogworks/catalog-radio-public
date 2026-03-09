const LOAD_FAILED = "LOAD_FAILED";
const PLAY_FAILED = "PLAY_FAILED";

export const LOAD_FAILED_ERR = {
  type: LOAD_FAILED,
  message: "Failed to load the requested track ⬇",
};

export const PLAY_FAILED_ERR = {
  type: PLAY_FAILED,
  message: "Failed to play the track 🔇",
};

export const DEFAULT_MUSIC_PLAYER = {
  track: null,
  playlist: null,
  i: 0,
  queue: [],
  error: null,
  loading: false,
  muted: false,
  playing: false,
  timeElapsed: 0,
  duration: 0,
  volume: 1.0,
  prevVolume: 1.0,
  repeat: false,
  lazilyFetchReleaseTracks: true,
};

export const INIT_HOWL = {
  src: [""],
  html5: false,
  format: ["mp3"],
};
