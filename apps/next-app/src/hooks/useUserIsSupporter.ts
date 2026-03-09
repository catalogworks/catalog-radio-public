// Hooks
import { useUser } from "@/store/UserContext";
import { useMemo } from "react";

// Utils
import { didUserSupportRecord } from "@/utils/musicPlayer";

// Types
import type { PlayableRecord } from "@/types/selectors";

export const useUserIsSupporter = ({ record }: { record: PlayableRecord }) => {
  const { trackCollection, releaseCollection } = useUser();

  const userIsSupporter = useMemo(
    () =>
      didUserSupportRecord({ ...record, trackCollection, releaseCollection }),
    [record, trackCollection, releaseCollection],
  );

  return userIsSupporter;
};
