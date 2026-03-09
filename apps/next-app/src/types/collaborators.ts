// Types
import type {
  Collaborator_Types_Enum,
  Collaborators,
  GetUsersByIdQuery,
  GetUserByIdQuery,
  Users,
} from "@/gql/types/__generated__/hasura/graphql";
import type { ReleasePageDraftRelease, ReleasePageRelease } from "./selectors";
import type { Address } from "viem";
import type { Split } from "@0xsplits/splits-sdk/types";
import type { FormattedSplitRecipient } from "@/types/users";

// a collaborator with allocated percents pulled from 0xSplits
export type AllocatedCollaborator = {
  collaborator_id: Address;
  name?: string | null;
  handle?: string | null;
  percentage: number;
  type: Collaborator_Types_Enum;
  picture_uri?: string | null;
  email?: string;
};

// a track with additional collaborator data pulled from 0xSplits
export type AllocatedTrack = ReleasePageRelease["tracks"][0] & {
  trackCollaborators: AllocatedCollaborator[];
};

// a release with additional collaborator data pulled from 0xSplits
export type AllocatedRelease = ReleasePageRelease & {
  releaseCollaborators: AllocatedCollaborator[];
  tracks: AllocatedTrack[];
};

export type AllocatedDraftTrack = ReleasePageDraftRelease["draft_tracks"][0] & {
  trackCollaborators?: AllocatedCollaborator[];
};

export type AllocatedDraftRelease = ReleasePageDraftRelease & {
  releaseCollaborators?: AllocatedCollaborator[];
  draft_tracks?: AllocatedDraftTrack[];
};

// Grid item collaborators
export type Collaborator = Pick<
  Collaborators,
  "id" | "collaborator_id" | "type"
> & {
  user: Pick<Users, "id" | "name" | "handle" | "picture_uri">;
};

export type DraftJsonbCollaborator = {
  collaboratorId: Address;
  name: string;
  email?: string;
  collaboratorType: Collaborator_Types_Enum;
  handle: string;
  pictureUri?: string;
  user?: GetUsersByIdQuery["catalog_users"][0];
};

export interface CollaboratorsStore {
  getSplitMetadata: (address: Address) => Promise<Split | undefined>;
  fetchSplitUsers: (
    split: Split,
    creator: GetUserByIdQuery["users_by_pk"],
  ) => Promise<FormattedSplitRecipient[] | null>;
}
