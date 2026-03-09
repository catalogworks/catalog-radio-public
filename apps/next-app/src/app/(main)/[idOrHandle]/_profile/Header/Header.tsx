// Components
import { buttonVariants } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Typography";
import Link from "next/link";
import { FollowButton } from "@/components/Buttons/FollowButton";
import { Settings } from "@/components/icons/menu/Settings";
import { ProfileBackground } from "./ProfileBackground";
import { ProfileAvatar } from "./ProfileAvatar";
import { Links } from "./Links";
import { Bio } from "./Bio";

// Utils
import { getDisplayName } from "@/utils/strings";

// Constants
import { PROFILE_HEADER } from "@/constants/mixpanel";

// Types
import type { UserProfile } from "@/types/selectors";

type HeaderProps = {
  user: UserProfile;
  isOwner: boolean;
  isLabelViewingArtistInRoster: boolean;
  isSubscribed: boolean;
};

export const Header = ({
  user,
  isOwner,
  isLabelViewingArtistInRoster,
  isSubscribed,
}: HeaderProps) => {
  const { name, handle, description, links, followers } = user;
  return (
    <>
      <ProfileBackground
        isLabelViewingArtistInRoster={isLabelViewingArtistInRoster}
        user={user}
        isOwner={isOwner}
      />
      <section className="relative flex flex-col gap-4">
        <div>
          <div data-nosnippet className="-mt-12 w-fit">
            <ProfileAvatar
              user={user}
              isOwner={isOwner}
              isLabelViewingArtistInRoster={isLabelViewingArtistInRoster}
            />
          </div>
          <div data-nosnippet className="absolute right-0 -mt-12">
            <div className="flex items-center gap-3">
              <Links links={links} />
              {isOwner ? (
                <Link
                  href="/settings/profile"
                  className={buttonVariants({
                    variant: "iconOutlineSecondary",
                    size: "iconSmall",
                  })}
                >
                  <Settings size={20} color="var(--palette-primary)" />
                </Link>
              ) : (
                <FollowButton
                  isSubscribed={isSubscribed}
                  following={user}
                  followId={followers[0]?.id}
                  location={PROFILE_HEADER}
                  className="w-[85px]"
                />
              )}
            </div>
          </div>
          <div className="mt-4">
            <Heading as="h1" className="truncate text-2xl">
              {getDisplayName(name)}
            </Heading>
            <Heading
              as="h2"
              className="truncate text-base text-muted-foreground"
            >
              @{getDisplayName(handle)}
            </Heading>
          </div>
        </div>
        {description && <Bio bio={description} />}
      </section>
    </>
  );
};
