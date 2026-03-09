// Utils
import {
  constructZipFileName,
  downloadBlob,
  getReleaseDownloadData,
} from "@/utils/download";
import { streamTranscodeJobProgress } from "@/utils/streamJobProgress";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { flattenPlayableTrack } from "@/utils/selectors/track";
import { setContext, captureException } from "@sentry/nextjs";
import { trackClientEvent } from "@/utils/events/client";
import { toast } from "sonner";

// Hooks
import { usePageName } from "./usePageName";
import { useState } from "react";
import { useUser } from "@/store/UserContext";

// Constants
import { DOWNLOAD_BUTTON_PRESSED } from "@/constants/mixpanel";

// Types
import type { PlayableRecord } from "@/types/selectors";
import type {
  CRTranscoderAlbumDownloadMinimalInput,
  CRTranscoderTrackDownloadMinimalInput,
  DownloadFormatValue,
} from "@/types/download";
import {
  initiateAlbumDownloadMinimal,
  initiateTrackDownloadMinimal,
} from "@/actions/download";

export const useDownloadAudio = (
  props: PlayableRecord,
  isOnCheckout = false,
) => {
  const [downloading, setDownloading] = useState(false);
  const page = usePageName();

  const { title, creator, collaborators } = flattenPlayableRecord(props);
  const { track, release } = props;
  const { jwt } = useUser();

  function createDownloadInput<K extends "track" | "release">(
    id: string,
    kind: K,
    format: DownloadFormatValue,
  ) {
    type TrackResult = K extends "track"
      ? CRTranscoderTrackDownloadMinimalInput
      : CRTranscoderAlbumDownloadMinimalInput;

    if (format.startsWith("mp3-")) {
      const bitrate = format === "mp3-320" ? 320 : 192;
      return (
        kind === "track"
          ? {
              trackId: id,
              outputFormat: "mp3" as const,
              mp3Bitrate: bitrate,
            }
          : {
              releaseId: id,
              outputFormat: "mp3" as const,
              mp3Bitrate: bitrate,
            }
      ) as TrackResult;
    }

    return (
      kind === "track"
        ? { trackId: id, outputFormat: format }
        : { releaseId: id, outputFormat: format }
    ) as TrackResult;
  }

  const downloadTrack = async (format: DownloadFormatValue) => {
    if (!track) return;

    setDownloading(true);
    trackClientEvent(DOWNLOAD_BUTTON_PRESSED, {
      track,
      release,
      creator,
      collaborators,
      isOnCheckout,
      page,
    });

    try {
      const { pageTitle } = flattenPlayableTrack(track);
      const trackDownloadInput = createDownloadInput(track.id, "track", format);

      const downloadRequest = await initiateTrackDownloadMinimal(
        trackDownloadInput,
        jwt,
      );

      let downloadURL: string;

      if (!downloadRequest.isAvailableToDownload && downloadRequest.jobId) {
        await new Promise<void>((resolve, reject) => {
          const jobId = downloadRequest.jobId as string;
          const progressStream = streamTranscodeJobProgress(
            jobId,
            "transcodeTrack",
          );

          progressStream
            .onProgress((progress) => {
              console.log("progress", progress);
            })
            .onComplete(async (isCompleted) => {
              if (isCompleted) {
                const res2 = await initiateTrackDownloadMinimal(
                  trackDownloadInput,
                  jwt,
                );
                if (res2.isAvailableToDownload && res2.url) {
                  downloadURL = res2.url;
                  const fileName = `${pageTitle}.zip`;
                  await downloadBlob(downloadURL, fileName, setDownloading);
                  resolve();
                } else {
                  reject(new Error("Download URL not available"));
                }
              } else {
                reject(new Error("Job did not complete successfully"));
              }
            })
            .onError((error) => {
              console.error("error", error);
              reject(error);
            })
            .start();
        });
      } else if (downloadRequest.url) {
        downloadURL = downloadRequest.url;
        const fileName = `${pageTitle}.zip`;
        await downloadBlob(downloadURL, fileName, setDownloading);
      }
    } catch (error) {
      setContext("track", { track });
      captureException(error);
      console.error(error);
      throw error;
    }
  };

  const downloadRelease = async (format: DownloadFormatValue) => {
    if (!release) return;
    setDownloading(true);

    const downloadData = getReleaseDownloadData(release);
    const fileName = `${constructZipFileName(downloadData)}.zip`;
    trackClientEvent(DOWNLOAD_BUTTON_PRESSED, {
      release,
      creator,
      collaborators,
      isOnCheckout,
      page,
    });

    try {
      const releaseDownloadInput = createDownloadInput(
        release.id,
        "release",
        format,
      );

      const downloadRequest = await initiateAlbumDownloadMinimal(
        releaseDownloadInput,
        jwt,
      );

      let downloadURL: string;
      if (!downloadRequest.isAvailableToDownload && downloadRequest.jobId) {
        await new Promise<void>((resolve, reject) => {
          const jobId = downloadRequest.jobId as string;
          const progressStream = streamTranscodeJobProgress(
            jobId,
            "transcodeAlbum",
          );

          progressStream
            .onProgress((progress) => {
              console.log("progress", progress);
            })
            .onComplete(async (isCompleted) => {
              if (isCompleted) {
                const res2 = await initiateAlbumDownloadMinimal(
                  releaseDownloadInput,
                  jwt,
                );
                if (res2.isAvailableToDownload && res2.url) {
                  downloadURL = res2.url;
                  await downloadBlob(downloadURL, fileName, setDownloading);
                  resolve();
                } else {
                  reject(new Error("Download URL not available"));
                }
              } else {
                reject(new Error("Job did not complete successfully"));
              }
            })
            .onError((error) => {
              console.error("error", error);
              reject(error);
            })
            .start();
        });
      } else if (downloadRequest.url) {
        downloadURL = downloadRequest.url;
        await downloadBlob(downloadURL, fileName, setDownloading);
      }
    } catch (error) {
      setContext("release", { release });
      captureException(error);
      console.error(error);
      throw error;
    }
  };

  const download = (format: DownloadFormatValue) => {
    toast.promise(track ? downloadTrack(format) : downloadRelease(format), {
      loading: `Downloading '${title}'`,
      success: "Download successful",
      error: "Download failed, please try again",
    });
  };

  return { downloading, download };
};
