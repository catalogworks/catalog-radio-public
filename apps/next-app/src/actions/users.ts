"use server";
import "server-only";

// Utils
import {
  generateBasicHandle,
  generateUniqueHandleWithRandomSuffix,
} from "@/utils/user";
import { makeGqlRequest, validateRequestBody } from "@/utils/requests";
import { setContext, captureException } from "@sentry/nextjs";
import { formatLinksForInsert } from "@/utils/links";
import { PrivyClient } from "@privy-io/server-auth";
import { type Address, isAddress } from "viem";
import { revalidatePath } from "next/cache";

// Constants
import {
  UPDATE_ACCOUNT_SETTINGS_PAYLOAD_SCHEMA,
  UPDATE_PROFILE_SETTINGS_PAYLOAD_SCHEMA,
} from "@/constants/forms/settings";
import { UPDATE_USER_AFTER_SIGNUP_PAYLOAD_SCHEMA } from "@/constants/forms/signup";
import { IS_PROD_ENV } from "@/constants/env";

// Types
import {
  CreateUserDocument,
  DeleteUserPaymentMethodDocument,
  GrantCreatorAccessDocument,
  UpdateAccountSettingsDocument,
  UpdateProfileSettingsDocument,
  UpdateUserAfterSignupDocument,
  UpdateUserEmailDocument,
  UpdateUserNameAndHandleDocument,
  UpdateUserProfilePictureDocument,
  UpdateUserProfileHeaderDocument,
  UpdateUserViewedWithdrawInfoDialogDocument,
  type Users,
  type Users_Insert_Input,
} from "@/gql/types/__generated__/hasura/graphql";
import type { SignupFormValues } from "@/constants/forms/signup";
import type { ProfileLink } from "@/types/users";

type AccountSettings = {
  userId: Address;
  email?: string | undefined;
  playLimit?: number | undefined;
  purchaseEmailsEnabled?: boolean;
  releasePublishedEmailsEnabled?: boolean;
  referralEmailsEnabled?: boolean;
};

export const updateAccountSettings = async (
  settingsData: AccountSettings,
  jwt: string | null,
) => {
  if (!jwt) throw new Error("No jwt provided");
  validateRequestBody({
    body: settingsData,
    schema: UPDATE_ACCOUNT_SETTINGS_PAYLOAD_SCHEMA,
    errorContext: "updating account settings",
  });
  const {
    userId,
    email,
    playLimit,
    purchaseEmailsEnabled,
    releasePublishedEmailsEnabled,
    referralEmailsEnabled,
  } = settingsData;

  const settings = {
    email: email?.trim() || null,
    playback_limit: !playLimit ? null : playLimit, // needed since zod formats "" --> 0
    purchase_emails_enabled: purchaseEmailsEnabled,
    release_published_emails_enabled: releasePublishedEmailsEnabled,
    referral_emails_enabled: referralEmailsEnabled,
  };

  try {
    console.log("⏳ updating account settings for ", userId);
    await makeGqlRequest({
      operation: UpdateAccountSettingsDocument,
      vars: { userId, settings },
      jwt,
    });

    console.log("✅ updated account settings for ", userId);
  } catch (error) {
    console.error("❌ error updating account settings");
    console.error(error);
    throw error;
  }
};

type ProfileSettings = {
  userId: Address;
  name: string;
  handle: string;
  bio?: string;
  links: Record<ProfileLink, string>;
};

export const updateProfileSettings = async (
  settingsData: ProfileSettings,
  jwt: string | null,
) => {
  if (!jwt) throw new Error("No jwt provided");
  validateRequestBody({
    body: settingsData,
    schema: UPDATE_PROFILE_SETTINGS_PAYLOAD_SCHEMA,
    errorContext: "updating profile settings",
  });
  const { userId, name, handle, bio, links } = settingsData;

  const formattedLinks = formatLinksForInsert(links, userId);

  try {
    console.log("⏳ updating profile settings for ", userId);
    await makeGqlRequest({
      operation: UpdateProfileSettingsDocument,
      vars: {
        userId,
        settings: { name, handle, description: bio },
        links: formattedLinks,
      },
      jwt,
    });

    revalidatePath(`/${handle}`);

    console.log("✅ updated profile settings for ", userId);
  } catch (error) {
    console.error("❌ error updating profile settings");
    console.error(error);
    throw error;
  }
};

const tryUpdateNameAndHandle = async (
  name: string,
  handle: string,
  userId: Address,
  jwt: string,
) => {
  try {
    await makeGqlRequest({
      operation: UpdateUserNameAndHandleDocument,
      vars: { userId, user: { name, handle } },
      jwt,
    });
    return { success: true, handle };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Uniqueness violation")
    ) {
      return {
        success: false,
        errorMessage: `Handle @${handle} already taken`,
        error,
      };
    }
    return {
      success: false,
      errorMessage: "Failed to update name/handle",
      error,
    };
  }
};

export const deletePreferredCardForUser = async (
  userId: Address,
  jwt: string,
) => {
  await makeGqlRequest({
    operation: DeleteUserPaymentMethodDocument,
    vars: { userId },
    jwt,
  });
};

export const updateNameAndHandle = async (
  name: string,
  userId: Address,
  jwt: string,
) => {
  if (!name || !userId || !jwt) {
    return { success: false, error: "Missing required data" };
  }

  console.log("⏳ updating user name/handle for ", userId);

  const attempts = [
    generateBasicHandle(name), // First attempt: remove spaces and lowercase
    generateUniqueHandleWithRandomSuffix(name), // Second attempt with unique handle
    generateUniqueHandleWithRandomSuffix(name), // Third attempt with another unique handle
  ];

  for (const handle of attempts) {
    const result = await tryUpdateNameAndHandle(name, handle, userId, jwt);
    if (!result.success) continue;

    revalidatePath(`/${result.handle}`);
    return { success: true, handle: result.handle };
  }

  // we returned early if there's no error
  const errorMessage = `Unable to generate a unique handle after ${attempts.length} attempts. Please try again later.`;
  setContext("updateNameAndHandle()", { name, userId });
  captureException(errorMessage);
  return { success: false, error: errorMessage };
};

export const createUser = async (user: Users_Insert_Input) => {
  console.log("⏳👤 creating user: ", user);
  try {
    const res = await makeGqlRequest({
      operation: CreateUserDocument,
      vars: { user: { ...user, email: user.email?.trim().toLowerCase() } },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });
    const createdUser = res?.data?.insert_users_one as Users;
    console.log("✅👤 user created: ", createdUser);
    return createdUser;
  } catch (e) {
    const error = e as Error;
    console.error("❌👤 error creating user:", error);
    setContext("user", { user });
    captureException(error);
    throw error;
  }
};

// creates a new user with the provided name/email, generating a privy embedded
// wallet + handle and giving them c2 artist access
export const inviteUser = async (
  inputtedName: string,
  email: string,
  invited_by: Address,
  isLabel = false,
) => {
  if (!email) throw new Error("Email is required");

  // pregenerate embedded wallet for the new user
  const privyAppId = process.env.PRIVY_APP_ID as string;
  const privyAppSecret = process.env.PRIVY_APP_SECRET as string;
  const privy = new PrivyClient(privyAppId, privyAppSecret);
  const { wallet } = await privy.importUser({
    linkedAccounts: [{ type: "email", address: email }],
    createEthereumWallet: true,
  });

  // construct the user object
  let createdUser: Partial<Users> | null | undefined;
  const id = wallet?.address.toLowerCase() as Address;
  const name = inputtedName ? inputtedName.trim() : id;
  const handle = isAddress(name) ? name : generateBasicHandle(name);
  const user = {
    id,
    name,
    handle,
    email,
    invited_by,
    isArtist: !isLabel,
    is_c2_artist: !isLabel,
    is_label: isLabel,
    is_dev: !IS_PROD_ENV,
  };

  try {
    // attempt to create the artist/label account
    createdUser = await createUser(user);
  } catch (e) {
    const error = e as Error;
    if (
      error.message.includes("Uniqueness violation") &&
      error.message.includes("users_handle_key")
    ) {
      console.error("user handle is taken, reattempting with new handle");
      user.handle = generateUniqueHandleWithRandomSuffix(name);
      createdUser = await createUser(user); // this could fail, but it's unlikely & low impact
    } else {
      setContext("inviteUser", { user });
      captureException(error);
      return { success: false, createdUser, message: error.message };
    }
  }
  revalidatePath("/admin/invite");
  return { success: true, createdUser };
};

export const updateUserAfterSignup = async (
  userData: SignupFormValues & { handle: string },
  jwt: string | null,
) => {
  if (!jwt) throw new Error("No jwt provided");
  validateRequestBody({
    body: userData,
    schema: UPDATE_USER_AFTER_SIGNUP_PAYLOAD_SCHEMA,
    errorContext: "updating user after signup",
  });
  const parsed = UPDATE_USER_AFTER_SIGNUP_PAYLOAD_SCHEMA.parse(userData);
  const { userId, name, handle, background_uri, links = {} } = parsed;

  const formattedLinks = formatLinksForInsert(links, userId);

  try {
    await makeGqlRequest({
      operation: UpdateUserAfterSignupDocument,
      vars: {
        userId,
        user: { name, background_uri, is_onboarded: true },
        links: formattedLinks,
      },
      jwt,
    });

    revalidatePath(`/${handle}`);
  } catch (error) {
    setContext("updateUserAfterSignup()", { userData });
    captureException(error);
    console.error("❌ error updating user");
    console.error(error);
    return {
      success: false,
      errorMessage: "Failed to update user after signup",
      error,
    };
  }
};

export const updateUserProfilePicture = async (
  userId: Address,
  pictureURI: string,
) => {
  try {
    console.log("⏳ updating profile picture for ", userId);
    await makeGqlRequest({
      operation: UpdateUserProfilePictureDocument,
      vars: { userId, pictureURI },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });
    console.log("✅ updated profile picture for ", userId);
    return { success: true };
  } catch (error) {
    console.error("❌ error updating profile picture");
    setContext("updateUserProfilePicture()", { userId, pictureURI });
    captureException(error);
    return {
      success: false,
      errorMessage: "Failed to update profile picture",
      error,
    };
  }
};

export const updateUserProfileHeader = async (
  userId: Address,
  pictureURI: string,
) => {
  try {
    console.log("⏳ updating profile header for ", userId);
    await makeGqlRequest({
      operation: UpdateUserProfileHeaderDocument,
      vars: { userId, pictureURI },
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });
    console.log("✅ updated profile header for ", userId);
    return { success: true };
  } catch (error) {
    console.error("❌ error updating profile header");
    setContext("updateUserProfileHeader()", { userId, pictureURI });
    captureException(error);
    return {
      success: false,
      errorMessage: "Failed to update profile header",
      error,
    };
  }
};

export const updateUserViewedWithdrawDialog = async (
  userId: Address,
  viewed: boolean,
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: UpdateUserViewedWithdrawInfoDialogDocument,
      vars: { userId, viewed },
      jwt,
    });
    return { success: true, user: res.data?.update_users_by_pk };
  } catch (error) {
    setContext("updateUserViewedWithdrawInfoDialog()", { userId, viewed });
    captureException(error);
    return { success: false, error };
  }
};

export const updateEmail = async (
  userId: Address,
  email: string,
  jwt: string,
) => {
  try {
    const res = await makeGqlRequest({
      operation: UpdateUserEmailDocument,
      vars: { userId, email },
      jwt,
    });
    return { success: true, user: res.data?.update_users_by_pk };
  } catch (error) {
    setContext("updateUserEmail()", { userId, email });
    captureException(error);
    return { success: false, error };
  }
};

export const grantCreatorAccess = async (
  userId: Address,
  jwt: string,
  isLabel = false,
) => {
  try {
    const res = await makeGqlRequest({
      operation: GrantCreatorAccessDocument,
      vars: { userId, isArtist: !isLabel, isLabel },
      jwt,
      adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
    });
    return { success: true, user: res.data?.update_users_by_pk };
  } catch (error) {
    console.error("❌ error granting creator access");
    console.error(error);
    setContext("grantCreatorAccess()", { userId, isLabel });
    captureException(error);
    return { success: false, error };
  }
};
