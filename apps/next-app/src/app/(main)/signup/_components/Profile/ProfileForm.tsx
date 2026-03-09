// Components
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/ui/Form";
import { AvatarInput } from "../Name/AvatarInput";
import { LinkInput } from "./LinkInput";

// Hooks
import { useSignup } from "@/store/SignupContext";
import { useUser } from "@/store/UserContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Actions
import { updateUserAfterSignup } from "@/actions/users";

// Utils
import { trackClientEvent } from "@/utils/events/client";
import { getPreviousRoute } from "@/utils/signup";
import { removeHttp } from "@/utils/links";
import { toast } from "sonner";

// Constants
import {
  ARTIST_SIGNUP_COMPLETED,
  LABEL_SIGNUP_COMPLETED,
  LISTENER_SIGNUP_COMPLETED,
  SAVE_PROFILE_BUTTON,
  SIGNUP_PAGE,
  SKIP_PROFILE_BUTTON,
  type SignupCompletedLocation,
} from "@/constants/mixpanel";
import { NAME, type SignupFormValues } from "@/constants/forms/signup";
import { DEFAULT_PROFILE_LINKS } from "@/constants/forms/settings";

// Types
import type { ImageUploadProps } from "../SignupFlow";
import { ProfileLink } from "@/types/users";
import type { Address } from "viem";

export const ProfileForm = ({
  imageSrc,
  isUploading,
  handleClick,
  handleDrop,
}: ImageUploadProps) => {
  const [isUpdatingUser, setIsUpdatingUser] = useState(false);

  const router = useRouter();

  const { userId, user, session, jwt, refreshUser } = useUser();
  const { form, setView } = useSignup();
  const { control, watch, setValue, handleSubmit } = form;
  const { name } = watch();

  // Populate links if they exist
  useEffect(() => {
    if (user?.links.length)
      setValue(
        "links",
        user.links.reduce(
          (acc, { type, url }) => ({ ...acc, [type]: removeHttp(url) }),
          {},
        ),
      );
  }, [user?.links, setValue]);

  // set background_uri
  useEffect(() => {
    if (user) {
      const background_uri = // use avatar as background if no background exists
        user.background_uri ?? user.picture_uri ?? undefined;
      setValue("background_uri", background_uri);
    }
  }, [user, setValue]);

  const onSubmit = async (
    data: SignupFormValues,
    location: SignupCompletedLocation,
  ) => {
    if (!userId || !session) throw new Error("No user provided");
    if (!jwt) throw new Error("No jwt provided");

    setIsUpdatingUser(true);

    try {
      const { handle, isC2Artist: is_c2_artist, isLabel: is_label } = session;
      const links = { ...DEFAULT_PROFILE_LINKS, ...data.links };
      const event = is_c2_artist
        ? ARTIST_SIGNUP_COMPLETED
        : is_label
          ? LABEL_SIGNUP_COMPLETED
          : LISTENER_SIGNUP_COMPLETED;

      await updateUserAfterSignup(
        { ...data, links, handle: handle || "" },
        jwt,
      );
      trackClientEvent(event, { user, page: SIGNUP_PAGE, location });
      await refreshUser(true);

      // Get previous route from sessionStorage or default to home
      const previousRoute = getPreviousRoute();
      const shouldGoBack = previousRoute && previousRoute !== "/signup";

      router.push(shouldGoBack ? previousRoute : "/home");
    } catch (error) {
      setIsUpdatingUser(false);
      toast.error("There was an error updating your profile, please try again");
      console.error(error);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-6 px-6 max-sm:mt-60 max-sm:pb-12 sm:max-w-125">
      <Heading className="mb-6">Create your profile</Heading>
      <div className="flex w-full items-center justify-center gap-6 max-sm:flex-col sm:items-start">
        <div className="flex flex-col items-center gap-6">
          <AvatarInput
            avatarSrc={imageSrc}
            userId={userId as Address}
            name={name}
            showGradient
            isUploading={isUploading}
            uploadError={null}
            handleClick={handleClick}
            handleDrop={handleDrop}
          />
          <Heading>{name}</Heading>
        </div>
        <Form {...form}>
          <form
            onSubmit={handleSubmit((data) =>
              onSubmit(data, SAVE_PROFILE_BUTTON),
            )}
            className="flex w-full flex-col gap-y-3 sm:min-w-75"
          >
            {Object.values(ProfileLink).map((type) => (
              <LinkInput
                key={type}
                type={type}
                control={control}
                disabled={isUpdatingUser}
              />
            ))}
          </form>
        </Form>
      </div>
      <div className="flex w-full gap-4">
        <Button
          type="button"
          variant="secondary"
          disabled={isUpdatingUser}
          onClick={() => setView(NAME)}
        >
          Back
        </Button>
        <Button
          type="submit"
          disabled={isUpdatingUser}
          onClick={handleSubmit((data) => onSubmit(data, SAVE_PROFILE_BUTTON))}
        >
          {isUpdatingUser ? "Saving..." : "Save"}
        </Button>
      </div>
      <Button
        variant="textSecondary"
        disabled={isUpdatingUser}
        onClick={handleSubmit((data) => onSubmit(data, SKIP_PROFILE_BUTTON))}
      >
        Skip, I&apos;ll do this later
      </Button>
    </div>
  );
};
