"use client";

// Components
import { Form } from "@/components/ui/Form";
import { DisplayNameInput } from "./DisplayNameInput";
import { HandleInput } from "./HandleInput";
import { LinkInputs } from "./LinkInputs";
import { BioInput } from "./BioInput";
import { SaveButton } from "../../_components/SaveButton";
import ProfileSettingsSkeleton from "../loading";
import ProfileSettings404 from "../not-found";
import ProfileSettingsError from "../error";

// Hooks
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useUser } from "@/store/UserContext";

// Actions
import { updateProfileSettings } from "@/actions/users";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { removeHttp } from "@/utils/links";
import { toast } from "sonner";

// Constants
import {
  DEFAULT_PROFILE_LINKS,
  DEFAULT_PROFILE_SETTINGS_FORM_VALUES,
  PROFILE_SETTINGS_FORM_SCHEMA,
  type ProfileSettingsFormValues,
} from "@/constants/forms/settings";

const ProfileSettingsForm = () => {
  const [updatingSettings, setUpdatingSettings] = useState(false);

  const {
    session,
    jwt,
    user,
    userId,
    userContextIsLoading,
    userError,
    refreshUser,
  } = useUser();

  const initialFormValues = useMemo(() => {
    if (!user) return DEFAULT_PROFILE_SETTINGS_FORM_VALUES;
    return {
      name: user.name ?? "",
      handle: user.handle ?? "",
      bio: user.description ?? "",
      links: user.links.reduce(
        (acc, { type, url }) => ({ ...acc, [type]: removeHttp(url) }),
        { ...DEFAULT_PROFILE_LINKS },
      ),
    };
  }, [user]);

  const form = useForm<ProfileSettingsFormValues>({
    resolver: zodResolver(PROFILE_SETTINGS_FORM_SCHEMA),
    values: initialFormValues,
  });

  const { control, reset } = form;

  const onSubmit = async (settingsData: ProfileSettingsFormValues) => {
    setUpdatingSettings(true);

    try {
      if (!userId || !jwt) {
        throw new Error("Hmm, it appears you're not logged in");
      }

      await updateProfileSettings(
        {
          userId,
          ...settingsData,
          links: { ...DEFAULT_PROFILE_LINKS, ...settingsData.links },
        },
        jwt,
      );
      await refreshUser(true);
      toast.success("Settings updated");
    } catch (error) {
      setContext("user", { user });
      setContext("settingsData", { settingsData });
      captureException(error);
      toast.error("We're having trouble updating your settings");
    }
    setUpdatingSettings(false);
  };

  useEffect(() => {
    if (user) {
      reset(initialFormValues);
    }
  }, [user, initialFormValues, reset]);

  if (!session?.jwt) return <ProfileSettings404 />;
  if (userError) return <ProfileSettingsError />;

  if (userContextIsLoading || !user) {
    return <ProfileSettingsSkeleton />;
  }

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit(onSubmit)(e);
        }}
      >
        <div className="flex w-full flex-col gap-y-6">
          <DisplayNameInput
            control={control}
            disabled={updatingSettings}
            showDescription={!!user?.isArtist || !!user?.is_label}
          />
          <HandleInput control={control} disabled={updatingSettings} />
          <BioInput control={control} disabled={updatingSettings} />
          <LinkInputs control={control} disabled={updatingSettings} />
          <SaveButton disabled={updatingSettings} />
        </div>
      </form>
    </Form>
  );
};

export default ProfileSettingsForm;
