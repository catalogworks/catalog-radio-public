// Hooks
import { useUser } from "@/store/UserContext";
import { useMemo } from "react";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";

// Types
import type { PlayableRecord } from "@/types/selectors";

export const useUserIsCreatorOrCollaborator = ({
  record,
}: { record: PlayableRecord }) => {
  const { userId } = useUser();

  const userIsCreatorOrCollaborator = useMemo(() => {
    if (!userId) return false;

    const { creator, collaborators } = flattenPlayableRecord(record);

    // Check if user is the creator
    if (creator.id === userId) return true;

    // Check if user is a collaborator
    if (collaborators && collaborators.length > 0) {
      return collaborators.some((collab) => collab.collaborator_id === userId);
    }

    return false;
  }, [record, userId]);

  return userIsCreatorOrCollaborator;
};
