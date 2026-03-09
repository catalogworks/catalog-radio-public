import type { useRouter } from "next/navigation";

/**
 * Redirects to the signup flow while preserving the current route
 * for return after signup completion
 */
export const redirectToSignupFlow = (router: ReturnType<typeof useRouter>) => {
  // Store current route for return after signup (but not if already on signup)
  if (typeof window !== "undefined" && window.location.pathname !== "/signup") {
    const fullPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    sessionStorage.setItem("previousRoute", fullPath);
  }
  router.push("/signup");
};

/**
 * Gets the previous route stored before signup redirect
 */
export const getPreviousRoute = (): string | null => {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem("previousRoute");
  }
  return null;
};
