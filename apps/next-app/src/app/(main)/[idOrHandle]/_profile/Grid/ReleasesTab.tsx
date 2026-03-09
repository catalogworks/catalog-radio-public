// Components
import { ReleasesGrid } from "./ReleasesGrid";

// Utils
import { getInitialReleasesById } from "@/utils/api/profiles";
import { notFound } from "next/navigation";

// Types
import type { UserProfile } from "@/types/selectors";

export const ReleasesTab = async ({
  user,
  isOwner,
}: { isOwner: boolean; user: UserProfile }) => {
  const initialReleases = await getInitialReleasesById(user.id);
  if (!initialReleases) return notFound();

  return (
    <ReleasesGrid
      isOwner={isOwner}
      releases={initialReleases.releases}
      legacyTracks={initialReleases.legacy}
      user={user}
    />
  );
};
