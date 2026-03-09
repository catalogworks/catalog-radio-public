"use client";

// Components
import { Form } from "@/components/ui/Form";
import { PreferredCardField } from "./PreferredCardField";
import { PlayLimitInput } from "./PlayLimitInput";
import { EmailInput } from "./EmailInput";
import { SaveButton } from "../../_components/SaveButton";
import { EmailNotificationsToggle } from "./EmailNotificationsToggle";
import AccountSettingsSkeleton from "../loading";
import AccountSettings404 from "../not-found";
import AccountSettingsError from "../error";

// Hooks
import { useEffect, useState } from "react";
import { useController, useForm } from "react-hook-form";
import { usePaymentMethod } from "@/hooks/usePaymentMethod";
import { useUpdateAccount } from "@privy-io/react-auth";
import { useUser } from "@/store/UserContext";

// Actions
import { updateAccountSettings, updateEmail } from "@/actions/users";

// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

// Constants
import {
  LISTENER_ACCOUNT_SETTINGS_FORM_SCHEMA,
  CREATOR_ACCOUNT_SETTINGS_FORM_SCHEMA,
  type AccountSettingsFormValues,
} from "@/constants/forms/settings";
import { EXITED_UPDATE_FLOW } from "@/constants/errors";

const AccountSettingsForm = () => {
  const [updatingSettings, setUpdatingSettings] = useState(false);
  const {
    session,
    jwt,
    user,
    userId,
    isEmbeddedWallet,
    userContextIsLoading,
    userError,
    refreshUser,
  } = useUser();

  const isCreator = !!(
    session?.isArtist ||
    session?.isC2Artist ||
    session?.isLabel
  );

  const { paypalVaultResponse, userPaymentMethod, loadPaymentMethod } =
    usePaymentMethod();

  const handleUpdatePrivyEmail = async () => {
    if (!userId || !jwt)
      return toast.error("Hmm, it appears you're not logged in");
    setUpdatingSettings(true);
    updatePrivyEmail();
  };

  const { updateEmail: updatePrivyEmail } = useUpdateAccount({
    onSuccess: async ({ user }) => {
      if (!user.email?.address)
        throw new Error("No email address returned by Privy's updateEmail()");
      // @ts-expect-error — we ensure userId is available in handleUpdatePrivyEmail() before calling updatePrivyEmail()
      const { success, error } = await updateEmail(userId, email.address, jwt);
      if (success) {
        toast.success(`Email updated to ${user.email.address}`);
        refreshUser();
      } else {
        // TODO — add retry logic
        toast.error("We're having trouble updating your email");
        console.error(error);
      }
      setUpdatingSettings(false);
    },
    onError: (error) => {
      setUpdatingSettings(false);
      if (error === EXITED_UPDATE_FLOW) return;
      toast.error("We're having trouble updating your email");
    },
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: included email as a temp fix for the preferred card not showing
  useEffect(() => {
    if (userId && jwt) loadPaymentMethod();
  }, [userId, jwt, user?.email, loadPaymentMethod]);

  const form = useForm<AccountSettingsFormValues>({
    resolver: zodResolver(
      isCreator
        ? CREATOR_ACCOUNT_SETTINGS_FORM_SCHEMA
        : LISTENER_ACCOUNT_SETTINGS_FORM_SCHEMA,
    ),
    defaultValues: {
      email: "",
      // @ts-ignore — playLimit is a nullable number type, but setting it to an empty string prevents controlled --> uncontrolled input errors
      playLimit: "",
      preferredCard: false,
      purchaseEmailsEnabled: true,
      releasePublishedEmailsEnabled: true,
      referralEmailsEnabled: true,
    },
  });

  const { control, reset, getValues } = form;

  const {
    field: { value: savePreferredCard },
  } = useController({ name: "preferredCard", control });

  const onSubmit = async (settingsData: AccountSettingsFormValues) => {
    setUpdatingSettings(true);

    try {
      if (!userId || !jwt) {
        throw new Error("Hmm, it appears you're not logged in");
      }

      const schema = isCreator
        ? CREATOR_ACCOUNT_SETTINGS_FORM_SCHEMA
        : LISTENER_ACCOUNT_SETTINGS_FORM_SCHEMA;
      const parsed = schema.parse(settingsData);

      const accountSettings = {
        userId,
        email: parsed.email,
        playLimit: parsed.playLimit,
        purchaseEmailsEnabled: parsed.purchaseEmailsEnabled,
        releasePublishedEmailsEnabled: parsed.releasePublishedEmailsEnabled,
        referralEmailsEnabled: parsed.referralEmailsEnabled,
      };

      await updateAccountSettings(accountSettings, jwt);
      refreshUser();
      toast.success("Settings updated");
    } catch (error) {
      setContext("user", { user });
      setContext("settingsData", { settingsData });
      captureException(error);
      toast.error("We're having trouble updating your settings");
    }
    setUpdatingSettings(false);
  };

  // populate the form with user data
  useEffect(() => {
    if (user) {
      reset({
        ...user,
        email: user.email ?? undefined,
        playLimit: user.playback_limit ?? undefined,
        purchaseEmailsEnabled: user.purchase_emails_enabled,
        releasePublishedEmailsEnabled: user.release_published_emails_enabled,
        referralEmailsEnabled: user.referral_emails_enabled,
      });
    }
  }, [user, reset]);

  // update default payment method
  useEffect(() => {
    reset({
      ...getValues(),
      preferredCard: !!userPaymentMethod?.paypal_vault_id,
    });
  }, [userPaymentMethod, getValues, reset]);

  if (!session?.jwt || (!user && !userContextIsLoading && !userError))
    return <AccountSettings404 />;
  if (userContextIsLoading && !user) return <AccountSettingsSkeleton />;
  if (userError) return <AccountSettingsError />;

  const emailInputDisabled =
    (isEmbeddedWallet && !!user?.email) || updatingSettings;

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit(onSubmit)(e);
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-3">
          <EmailInput
            control={control}
            disabled={emailInputDisabled}
            required={isCreator}
            updateButtonDisabled={updatingSettings}
            showUpdateButton={isEmbeddedWallet}
            updatePrivyEmail={handleUpdatePrivyEmail}
          />
          <EmailNotificationsToggle
            control={control}
            disabled={updatingSettings}
            showPurchaseNotifications={isCreator}
          />
        </div>
        {isCreator && (
          <PlayLimitInput control={control} disabled={updatingSettings} />
        )}
        {savePreferredCard && (
          <PreferredCardField
            control={control}
            paypalVaultResponse={paypalVaultResponse}
          />
        )}
        <SaveButton disabled={updatingSettings} />
      </form>
    </Form>
  );
};

export default AccountSettingsForm;
