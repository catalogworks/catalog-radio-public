// Utils
import { sealData, unsealData } from "iron-session";
import { getIronSession } from "iron-session";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

// Constants
import { COOKIE_NAME } from "@/constants/session";

// Types
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import type { Users } from "@/gql/types/__generated__/hasura/graphql";
import type { NextRequest, NextResponse } from "next/server";
import type { Address } from "viem";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET cannot be empty.");
}

if (!process.env.WALLETCONNECT_PROJECT_ID) {
  throw new Error("WALLETCONNECT_PROJECT_ID cannot be empty.");
}

const SESSION_OPTIONS = {
  cookieName: COOKIE_NAME,
  ttl: 60 * 60 * 24 * 120, // 120 days
  password: process.env.SESSION_SECRET,
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 120, // 120 days
    path: "/",
  },
};

export type ISession = {
  nonce?: string;
  jwt?: string;
  handle?: string;
  address?: Address;
  isAdmin?: boolean;
  isCurator?: boolean;
  isArtist?: boolean;
  isC2Artist?: boolean;
  isLabel?: boolean;
  name?: string;
  avatarSrc?: string;
  isOnboarded?: boolean;
};

/**
 * Get the session (for server component usage)
 * @returns Promise<ISession>
 */
export async function getServerSession() {
  const session = await getIronSession<ISession>(
    // @ts-ignore // TODO — fix type error
    await cookies(),
    SESSION_OPTIONS,
  );
  return session;
}

/**
 * Get the session (for middleware + API routes usage)
 * @param req
 * @returns Promise<ISession>
 */
export async function getRequestSession(req: NextRequest) {
  const sessionCookie = req.cookies.get(COOKIE_NAME)?.value;
  if (!sessionCookie) return {};
  try {
    return await unsealData<ISession>(sessionCookie, {
      password: process.env.SESSION_SECRET as string,
    });
  } catch (error) {
    console.error("Error unsealing session cookie:", error);
    return {};
  }
}

export async function setSessionCookie(
  res: NextResponse,
  sessionData: ISession,
) {
  const sealed = await sealData(sessionData, {
    password: process.env.SESSION_SECRET as string,
  });

  res.cookies.set(COOKIE_NAME, sealed, SESSION_OPTIONS.cookieOptions);
}

export async function clearSessionCookie(res: NextResponse) {
  res.cookies.delete(COOKIE_NAME);
}

export const getRequestCookie = async (
  cookies: ReadonlyRequestCookies,
): Promise<ISession | null> => {
  const cookie = cookies.get(COOKIE_NAME);

  if (!cookie) return null;

  const session = await unsealData<ISession>(cookie.value, {
    password: process.env.SESSION_SECRET as string,
  });

  return session;
};

export const getJwtForUserRole = async (
  user: Partial<Users>,
): Promise<string> => {
  if (!user) throw new Error("User not found");

  const roles = ["user", "self"];
  let defaultRole = "self";

  if (user.isAdmin) {
    roles.push("admin");
    defaultRole = "admin";
  }
  const token: string = jwt.sign(
    {
      user,
      userId: user.id,
      "https://hasura.io/jwt/claims": {
        "x-hasura-user-id": user.id,
        "x-hasura-default-role": defaultRole,
        "x-hasura-allowed-roles": roles,
      },
    },
    process.env.JWT_SECRET_KEY as string,
  );
  return token;
};
