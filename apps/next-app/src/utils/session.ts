// Utils
import { setContext, captureException } from "@sentry/nextjs";

// Types
import type { User as PrivyUser } from "@privy-io/react-auth";
import type { DecodedJwt, User } from "@/types/jwt";
import type { ISession } from "./api/session";

const base64UrlDecode = (str: string) => {
  // convert b64url to b64
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  // add padding if missing
  while (base64.length % 4) {
    base64 += "=";
  }
  const decoded = atob(base64);
  return decoded;
};

export const extractUserFromJwt = (jwt: string | null): User | null => {
  if (!jwt || jwt === "undefined") return null;
  const parts = jwt.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid JWT");
  }

  const decodedPayload = base64UrlDecode(parts[1]);
  const payload = JSON.parse(decodedPayload) as DecodedJwt;
  return payload.user;
};

export const clearJwt = () => {
  localStorage.removeItem("hasuraJwt");
  window.dispatchEvent(
    new CustomEvent("jwtUpdated", { detail: { jwt: null } }),
  );
};

export const clearSessionAndLocalStorage = async () => {
  try {
    const res = await fetch("/api/session", { method: "DELETE" });

    if (!res.ok) {
      const resText = await res.text();
      setContext("/api/session response", { res });
      throw new Error(`Failed to fetch user session: ${resText}`);
    }
  } catch (error) {
    captureException(error);
    console.error("Error clearing session/local storage", error);
  }

  clearJwt();
};

export const updateSessionAfterAuthentication = async (
  user: PrivyUser,
  trackLoginEvent = false,
): Promise<ISession | null> => {
  try {
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, trackLoginEvent }),
    });

    if (!res.ok) {
      const resText = await res.text();
      setContext("/api/session response", { res });
      throw new Error(`Failed to update session: ${resText}`);
    }

    const session = (await res.json()) as ISession;
    const { jwt } = session;
    localStorage.setItem("hasuraJwt", jwt as string);
    window.dispatchEvent(new CustomEvent("jwtUpdated", { detail: { jwt } }));
    return session;
  } catch (error) {
    setContext("user", { user });
    captureException(error);
    console.error("Error updating session", error);
    return null;
  }
};
