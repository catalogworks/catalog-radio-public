// Utils
import { type Address, isAddress } from "viem";
import { flattenPlayableRecord } from "./selectors/record";

// Constants
import { RELEASE_TYPE } from "@/constants/release";
import { flattenReleaseMetadata } from "./selectors/release";

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type {
  DashboardDraftRelease,
  DashboardDraftReleaseWithCollaborators,
  DashboardReleaseCollaborator,
  PlayableRecord,
  RecordWithCollaborators,
  ReleaseMetadata,
} from "@/types/selectors";
import type {
  Collaborator,
  DraftJsonbCollaborator,
} from "@/types/collaborators";
import type { BasicUser } from "@/types/users";

export const getDisplayedCollaborators = ({
  release,
  track,
  draft,
}: RecordWithCollaborators): Collaborator[] => {
  if (!release && !track && !draft) return [];
  const collaborators = draft
    ? draft.collaborators.map((x) => ({ ...x, id: "missingId" }))
    : release
      ? release.release_collaborators
      : track.collaborators;

  // Filter out collaborators that haven't set a custom name
  const collaboratorsWithNames = collaborators?.filter(
    ({ user, type }) =>
      user && !isAddress(user.name) && type === Collaborator_Types_Enum.Artist,
  );

  // typecasting
  const typedCollaborators = collaboratorsWithNames?.map((c) => ({
    ...c,
    collaborator_id: c.collaborator_id as Address,
    user: { ...c.user, id: c.user.id as Address },
  }));

  return typedCollaborators;
};

type GetCollaboratorsStringProps = {
  collaborators?: Collaborator[];
  showComma: boolean;
};
export const getCollaboratorsString = ({
  collaborators,
  showComma,
}: GetCollaboratorsStringProps) => {
  if (!collaborators?.length) return "";
  return `${showComma ? ", " : ""}${collaborators
    .map((c) => c.user.name)
    .join(", ")}`;
};

const constructReleaseArtistsString = (
  creator: {
    name: string;
    isLabel: boolean;
  },
  displayedCollaborators: Collaborator[] | undefined,
  isCompilation: boolean,
) => {
  const creatorName = !creator.isLabel || isCompilation ? creator.name : "";
  const collaboratorsString = getCollaboratorsString({
    collaborators: displayedCollaborators,
    showComma: !creator.isLabel,
  });

  return `${creatorName}${collaboratorsString}`;
};

export const getReleaseArtistsStringFromMetadata = (
  release: ReleaseMetadata,
) => {
  const {
    creator,
    displayedCollaborators,
    type: releaseType,
  } = flattenReleaseMetadata(release);

  const isCompilation = releaseType === RELEASE_TYPE.COMPILATION;
  return constructReleaseArtistsString(
    creator,
    displayedCollaborators,
    isCompilation,
  );
};

export const getReleaseArtistsString = (trackOrRelease: PlayableRecord) => {
  const { creator, displayedCollaborators, releaseType } =
    flattenPlayableRecord(trackOrRelease);

  const isCompilation =
    !trackOrRelease.track && releaseType === RELEASE_TYPE.COMPILATION;

  return constructReleaseArtistsString(
    creator,
    displayedCollaborators,
    isCompilation,
  );
};

export const extractCollaboratorIdsFromDrafts = (
  drafts: DashboardDraftRelease[],
) => {
  const collaboratorIds: Address[] = [];
  for (const draft of drafts) {
    if (!draft.collaborators) continue;
    const collaborators = draft.collaborators as DraftJsonbCollaborator[];
    collaboratorIds.push(...collaborators.map((x) => x.collaboratorId));
  }
  return collaboratorIds;
};

/**
 * merges a list of drafts with the collaborators referencing the users table
 * the resulting list is used in the dashboard table
 * */
export const mergeCollaboratorsWithDrafts = (
  drafts: DashboardDraftRelease[],
  users: BasicUser[],
): DashboardDraftReleaseWithCollaborators[] => {
  const mergedDrafts: DashboardDraftReleaseWithCollaborators[] = [];
  for (const draft of drafts) {
    const collaborators = (draft.collaborators ||
      []) as DraftJsonbCollaborator[];
    const mergedCollaborators: DashboardReleaseCollaborator[] = [];
    for (const collaborator of collaborators) {
      const user = users.find((x) => x.id === collaborator.collaboratorId);
      if (user) {
        mergedCollaborators.push({
          collaborator_id: collaborator.collaboratorId,
          type: collaborator.collaboratorType,
          user,
        });
      }
    }
    mergedDrafts.push({
      ...draft,
      collaborators: mergedCollaborators,
    });
  }
  return mergedDrafts;
};
