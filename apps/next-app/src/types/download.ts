import type { DownloadFormatsMap } from "@/constants/download";

export type CRTranscoderAudioInputFormat = "wav" | "flac" | "aiff";
export type CRTranscoderAudioOutputFormat =
  | "mp3"
  | "mp4"
  | "aiff"
  | "flac"
  | "wav"
  | "ogg";

export type CRTranscoderMp3Bitrate = 320 | 192;
export type CRTranscoderMp4Codec = "aac" | "alac";

interface CRTranscoderAlbumTrack {
  trackId: string;
  audioTxId: string;
  inputFormat: CRTranscoderAudioInputFormat;
  metadata: CRTranscoderTrackMetadataInput;
}

interface CRTranscoderAlbumMetadataInput {
  artist: string;
  album: string;
  genre?: string;
  comment?: string;
  year: string;
  composer?: string;
}

interface CRTranscoderTrackMetadataInput {
  artist: string;
  title: string;
  album?: string;
  genre?: string;
  track?: string; // track number
  date?: string; // year
  comment?: string;
  year?: string;
  composer?: string;
}

export interface CRTranscoderAlbumDownloadInput {
  releaseId: string;
  artworkTxId: string;
  inputFormat: CRTranscoderAudioInputFormat;
  outputFormat: CRTranscoderAudioOutputFormat;
  mp3Bitrate?: CRTranscoderMp3Bitrate;
  mp4Codec?: CRTranscoderMp4Codec;
  tracks: CRTranscoderAlbumTrack[];
  metadata: CRTranscoderAlbumMetadataInput;
}

export interface CRTranscoderAlbumDownloadMinimalInput {
  releaseId: string;
  outputFormat: CRTranscoderAudioOutputFormat;
  mp3Bitrate?: CRTranscoderMp3Bitrate;
  mp4Codec?: CRTranscoderMp4Codec;
}

export interface CRTranscoderTrackDownloadInput {
  trackId: string;
  audioTxId: string;
  artworkTxId: string;
  metadata: CRTranscoderTrackMetadataInput;
  inputFormat: CRTranscoderAudioInputFormat;
  outputFormat: CRTranscoderAudioOutputFormat;
  mp3Bitrate?: CRTranscoderMp3Bitrate;
  mp4Codec?: CRTranscoderMp4Codec;
}

export interface CRTranscoderTrackDownloadMinimalInput {
  trackId: string;
  outputFormat: CRTranscoderAudioOutputFormat;
  mp3Bitrate?: CRTranscoderMp3Bitrate;
  mp4Codec?: CRTranscoderMp4Codec;
}

export type JobTypeTranscode = "transcodeTrack" | "transcodeAlbum";

export type DownloadFormatValue = (typeof DownloadFormatsMap)[number]["value"];
