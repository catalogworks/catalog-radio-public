// Components
import { Header } from "./Header/Header";
import { Navigation } from "./Navigation";

// Types
import type { UserProfile } from "@/types/selectors";

export const ProfileContainer = ({
  children,
  isOwner,
  isLabelViewingArtistInRoster,
  user,
  showAppearsOn,
  showArtistsTab,
  isArtistOrLabel,
  hasReleases,
  isSubscribed,
}: {
  isArtistOrLabel: boolean;
  showAppearsOn: boolean;
  showArtistsTab: boolean;
  isLabelViewingArtistInRoster: boolean;
  user: UserProfile;
  isOwner: boolean;
  hasReleases: boolean;
  isSubscribed: boolean;
  children: React.ReactNode;
}) => {
  return (
    <div className="mx-auto my-15 w-full px-4 pb-20 pt-8 sm:px-8 md:max-w-[1250px] lg:px-0 2xl:max-w-[1350px]">
      <Header
        user={user}
        isLabelViewingArtistInRoster={isLabelViewingArtistInRoster}
        isOwner={isOwner}
        isSubscribed={isSubscribed}
      />
      <Navigation
        showReleasesTab={isArtistOrLabel}
        showAppearsOnTab={showAppearsOn}
        showArtistsTab={showArtistsTab}
        hasReleases={hasReleases}
      />

      {children}
    </div>
  );
};
