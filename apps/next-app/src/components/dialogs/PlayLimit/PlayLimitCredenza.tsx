// Components
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { Text } from "@/components/ui/Typography";
import { StackedAvatars } from "@/components/Avatar/StackedAvatars";
import { Avatar } from "@/components/Avatar/Avatar";
import { SupportButton } from "./SupportButton";
import Image from "next/image";

// Hooks
import { useCheckout } from "@/store/CheckoutContext";

// Utils
import { flattenPlayableTrack } from "@/utils/selectors/track";

// Types
import type { PlayableTrack } from "@/types/selectors";

export type PlayLimitCredenzaProps = {
  track: PlayableTrack;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const PlayLimitCredenza = (props: PlayLimitCredenzaProps) => {
  const { track, isOpen, onOpenChange } = props;
  const { reset } = useCheckout();

  const { title, artworkSrc, artworkAlt, creator, displayedCollaborators } =
    flattenPlayableTrack(track);

  const onChange = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  return (
    <Credenza open={isOpen} onOpenChange={onChange}>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle className="text-center">
            Want unlimited playback?
          </CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody className="flex flex-col items-center gap-3 text-center">
          <div className="relative mx-auto mt-6 aspect-square w-[167px]">
            <Image
              src={artworkSrc}
              alt={artworkAlt}
              fill
              className="rounded-lg object-cover"
            />
            {displayedCollaborators.length ? (
              <StackedAvatars
                users={[
                  { ...creator, picture_uri: creator.avatarUri },
                  ...displayedCollaborators.map((c) => c.user),
                ]}
                size="md"
                className="absolute -bottom-5 -left-8"
              />
            ) : (
              <Avatar
                userId={creator.id}
                username={creator.handle}
                src={creator.avatarUri}
                size="md"
                className="absolute -bottom-5 -left-8 border-2 border-[var(--palette-background)]"
              />
            )}
            <Image
              src="/assets/icons/misc/abstract/infinite.svg"
              alt="Infinite icon"
              width={54}
              height={51}
              className="absolute -right-6 -top-6"
            />
            <Image
              src="/assets/icons/misc/abstract/replay.svg"
              alt="Replay icon"
              width={51}
              height={48}
              className="absolute -bottom-6 -right-6 h-auto"
            />
          </div>
          <div className="mt-2">
            <Text>{title}</Text>
            <Text variant="caption">
              {!creator.isLabel && creator.name}
              {displayedCollaborators?.map(
                ({ user }, i) =>
                  `${!creator.isLabel || i !== 0 ? ", " : ""}${user.name}`,
              )}
            </Text>
          </div>
          <CredenzaDescription>
            Support the artist by purchasing this track, and listen as much as
            your heart desires.
          </CredenzaDescription>
        </CredenzaBody>
        <CredenzaFooter>
          <SupportButton
            track={track}
            setIsPlayLimitDialogOpen={onOpenChange}
          />
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
};
