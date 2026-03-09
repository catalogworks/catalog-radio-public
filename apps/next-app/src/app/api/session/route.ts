// Utils
import {
  getJwtForUserRole,
  getRequestSession,
  setSessionCookie,
  clearSessionCookie,
  type ISession,
} from "@/utils/api/session";
import { captureException } from "@sentry/nextjs";
import { trackServerEvent } from "@/utils/events/server";
import { type AuthTokenClaims, PrivyClient } from "@privy-io/server-auth";
import { getUserById } from "@/utils/api/users";

// Actions
import { createUser } from "@/actions/users";

// Constants
import { LOG_IN, SIGN_UP } from "@/constants/mixpanel";
import { IS_PROD_ENV } from "@/constants/env";

// Types
import { type NextRequest, NextResponse } from "next/server";
import type { Address } from "viem";

const privy = new PrivyClient(
  process.env.PRIVY_APP_ID as string,
  process.env.PRIVY_APP_SECRET as string,
);

/**
 * Executes an asynchronous callback with the provided value and returns the original value.
 * This allows performing side effects without altering the flow of data in asynchronous operations.
 *
 * @param value - The input value to be passed to the callback.
 * @param cb - An asynchronous callback function that performs a side effect with the input value.
 *             It should accept a value of type T and return a Promise<unknown>.
 * @returns Promise<T> - A promise that resolves to the original input value after the callback has been executed.
 *
 */

const tap = async <T>(
  value: T,
  cb: (value: T) => Promise<unknown>,
): Promise<T> => {
  await cb(value);
  return value;
};

const fetchOrCreateUser = async ({
  address,
  email,
  trackLoginEvent = false,
}: {
  address: Address;
  email?: string;
  trackLoginEvent?: boolean;
}) => {
  let user = await getUserById(address);

  if (!user) {
    // insert a new user with id, handle & name set to the connected user's address
    const id = address.toLowerCase();
    user = await createUser({
      id,
      name: id,
      handle: id,
      email,
      is_dev: !IS_PROD_ENV,
    });

    trackServerEvent(SIGN_UP, { distinct_id: address });
  }

  if (trackLoginEvent) trackServerEvent(LOG_IN, { distinct_id: address });
  return user;
};

export const GET = async (req: NextRequest): Promise<NextResponse> => {
  const session = await getRequestSession(req);
  return NextResponse.json(session);
};

/*
 * Invoked upon login
 * Creates a user if it doesn't exist
 * Params: user object from useLogin callback
 * Compares user id against the one returned on the verified claims
 */

export const POST = async (req: NextRequest) => {
  try {
    const { user, trackLoginEvent } = await req.json();
    const authToken = req.cookies.get("privy-token");
    const address = user.wallet.address;
    const email: string | undefined = user.email?.address;

    let verifiedClaims: AuthTokenClaims | undefined;
    try {
      // verify Privy auth token
      verifiedClaims = await privy.verifyAuthToken(authToken?.value as string);

      if (!verifiedClaims || verifiedClaims.userId !== user.id) {
        return NextResponse.json(
          { error: "Invalid authentication token" },
          { status: 401, headers: { "Content-Type": "application/json" } },
        );
      }
    } catch (error) {
      console.error(
        "Error verifying auth token, POST: ",
        error,
        "authToken",
        authToken,
      );
    }

    // fetch or create user
    const dbUser = await fetchOrCreateUser({
      address,
      email,
      trackLoginEvent,
    });

    const jwt = dbUser ? await getJwtForUserRole(dbUser) : null;

    if (dbUser && jwt) {
      // create session data
      const sessionData: ISession = {
        jwt,
        address: address.toLowerCase() as Address,
        handle: dbUser?.handle,
        isAdmin: dbUser?.isAdmin,
        isCurator: dbUser?.isCurator,
        isArtist: dbUser?.isArtist,
        isC2Artist: dbUser?.is_c2_artist,
        isLabel: dbUser?.is_label,
        name: dbUser?.name,
        avatarSrc: dbUser?.picture_uri || undefined,
        isOnboarded: dbUser?.is_onboarded,
      };

      const response = NextResponse.json(sessionData);

      // set session cookie
      await setSessionCookie(response, sessionData);
      return response;
    }

    return NextResponse.json(
      { error: "failed to create user session" },
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error updating the session, POST:", error);
    captureException(error);

    let errorMessage = "POST error occurred";
    if (typeof error === "string") {
      errorMessage = error;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    return NextResponse.json(
      { error: errorMessage },
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};

export const DELETE = async (req: NextRequest): Promise<NextResponse> => {
  const response = NextResponse.json({
    message: "Session cleared successfully",
  });

  // Clear the session cookie
  await clearSessionCookie(response);

  return response;
};
