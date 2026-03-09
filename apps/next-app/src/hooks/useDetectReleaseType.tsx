// Hooks
import { type Control, useController, useWatch } from "react-hook-form";
import { useState, useEffect } from "react";

// Constants
import { RELEASE_TYPE } from "@/constants/release";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";

const SINGLE_TRACK_COUNT = 1;
const EP_TRACK_COUNT_MIN = 2;
const EP_TRACK_COUNT_MAX = 6;
const ALBUM_TRACK_COUNT_MIN = 7;

const { SINGLE, EP, ALBUM, COMPILATION } = RELEASE_TYPE;

export const useDetectReleaseType = (control: Control<UploadFormValues>) => {
  const tracks = useWatch({ control, name: "tracks" });
  const numberOfTracks = tracks.length;

  const { field } = useController({ name: "releaseType", control });

  const [userChangedReleaseType, setUserChangedReleaseType] = useState(false);
  const [prevNumTracks, setPrevNumTracks] = useState(numberOfTracks);

  const fromNoTracksToSingle =
    !prevNumTracks && numberOfTracks === SINGLE_TRACK_COUNT;
  const fromSingleToEP =
    prevNumTracks < EP_TRACK_COUNT_MIN && numberOfTracks >= EP_TRACK_COUNT_MIN;
  const fromEPToSingle =
    prevNumTracks >= EP_TRACK_COUNT_MIN && numberOfTracks < EP_TRACK_COUNT_MIN;
  const fromEPToAlbum =
    prevNumTracks < ALBUM_TRACK_COUNT_MIN &&
    numberOfTracks >= ALBUM_TRACK_COUNT_MIN;
  const fromAlbumToEP =
    prevNumTracks >= ALBUM_TRACK_COUNT_MIN &&
    numberOfTracks < ALBUM_TRACK_COUNT_MIN;

  const releaseTypeBoundaryCrossed =
    numberOfTracks !== prevNumTracks &&
    (fromNoTracksToSingle ||
      fromSingleToEP ||
      fromEPToSingle ||
      fromEPToAlbum ||
      fromAlbumToEP);

  useEffect(() => {
    if (numberOfTracks === 0) return;
    if (userChangedReleaseType && !releaseTypeBoundaryCrossed) return;

    let newReleaseType = field.value;
    if (numberOfTracks === SINGLE_TRACK_COUNT) {
      // A 1 track record is always a Single (can't have Compilations that are 1 track)
      newReleaseType = SINGLE;
    } else if (newReleaseType !== COMPILATION) {
      // for non-Compilations, we infer the type from # of tracks
      if (
        numberOfTracks >= EP_TRACK_COUNT_MIN &&
        numberOfTracks <= EP_TRACK_COUNT_MAX
      ) {
        newReleaseType = EP;
      } else if (numberOfTracks >= ALBUM_TRACK_COUNT_MIN) {
        newReleaseType = ALBUM;
      }
    }

    if (newReleaseType !== field.value) {
      field.onChange(newReleaseType);
      setUserChangedReleaseType(false);
    }
    setPrevNumTracks(numberOfTracks);
  }, [
    numberOfTracks,
    field,
    userChangedReleaseType,
    releaseTypeBoundaryCrossed,
  ]);
  return {
    releaseType: field.value as RELEASE_TYPE,
    setUserChangedReleaseType,
  };
};
