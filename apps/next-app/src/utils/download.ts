// Utils
import { flattenPlayableRelease } from "./selectors/release";
import { getArweaveGatewayUri } from "./links";
import fileDownload from "js-file-download";

// Types
import type { DownloadableFile } from "@catalogworks/cr-zipper/browser";
import type { PlayableRelease } from "@/types/selectors";
import type { Dispatch, SetStateAction } from "react";

export const downloadBlob = async (
  url: string,
  filename: string,
  setDownloading: Dispatch<SetStateAction<boolean>>,
) => {
  return fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.blob();
    })
    .then((blob) => {
      fileDownload(blob, filename);
      setDownloading(false);
    })
    .catch((error) => {
      setDownloading(false);
      throw error;
    });
};

export const constructZipFileName = (downloadData: DownloadableFile[]) => {
  const artistName = downloadData[0].artist as string;
  const albumName = downloadData[0].name as string;
  const sanitizedArtistName = artistName.replace(/\s+/g, "-");
  const sanitizedAlbumName = albumName.replace(/\s+/g, "-");
  return `${sanitizedArtistName}-${sanitizedAlbumName}`;
};

export const getReleaseDownloadData = (
  release: PlayableRelease,
): Array<DownloadableFile> => {
  const { title, creator, artworkSrc, artworkAlt, tracks } =
    flattenPlayableRelease(release);
  return tracks.map((track) => {
    const { title: trackTitle, arweave_tx_id_compressed_audio } = track;
    return {
      album: title,
      name: title,
      title: trackTitle,
      url: getArweaveGatewayUri(arweave_tx_id_compressed_audio as string),
      artist: creator.name,
      albumArtist: creator.name,
      albumArt: {
        data: artworkSrc,
        pictureType: "front-cover",
        description: artworkAlt,
        useUnicodeEncoding: false,
      },
    };
  });
};
