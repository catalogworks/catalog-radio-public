// Utils
import {
  generateCompositeSplitArgs,
  generateSalt,
  type MiniCollaborator,
} from "../splits";

// Types
import type {
  AllocatedDraftRelease,
  AllocatedRelease,
  AllocatedTrack,
  AllocatedDraftTrack,
} from "@/types/collaborators";
import type { Address } from "viem";

export const getReleaseCompositeArgs = (
  release?: AllocatedRelease | AllocatedDraftRelease,
) => {
  if (!release || !release.creator) return null;

  let tracksSource: (AllocatedTrack | AllocatedDraftTrack)[] = [];
  if ("tracks" in release && release.tracks) {
    tracksSource = release.tracks;
  } else if (
    "draft_tracks" in release &&
    (release as AllocatedDraftRelease).draft_tracks
  ) {
    tracksSource = (release as AllocatedDraftRelease).draft_tracks;
  }

  const processedTracks = tracksSource.map(
    (x: AllocatedTrack | AllocatedDraftTrack) => ({
      collaborators: (x.trackCollaborators || []).map((collaborator) => ({
        id: collaborator.collaborator_id as Address,
        percentage: collaborator.percentage.toString(),
      })) as MiniCollaborator[],
    }),
  );

  // there is no split if there are no collaborators
  if (processedTracks.every((track) => !track.collaborators.length)) {
    return null;
  }

  return generateCompositeSplitArgs(
    release.creator.id as Address,
    processedTracks,
    generateSalt(),
  );
};
