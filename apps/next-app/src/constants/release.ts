export enum RELEASE_TYPE {
  SINGLE = "Single",
  EP = "EP",
  ALBUM = "Album",
  COMPILATION = "Compilation",
}

export enum RELEASE_VISIBILITY {
  PRIVATE = "Private",
  PUBLIC = "Public",
  SCHEDULED = "Scheduled",
}

export const MIME_TYPES_MAP: {
  [key: string]: { extension: string; format: string };
} = {
  "audio/mp3": { extension: ".mp3", format: "MP3" },
  "audio/wav": { extension: ".wav", format: "WAV" },
  "audio/x-wav": { extension: ".wav", format: "WAV" },
  "audio/flac": { extension: ".flac", format: "FLAC" },
  "audio/x-flac": { extension: ".flac", format: "FLAC" },
  "audio/aiff": { extension: ".aif", format: "AIFF" },
  "audio/x-aiff": { extension: ".aif", format: "AIFF" },
};
