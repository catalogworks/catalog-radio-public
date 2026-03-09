// Utils
import {
  getTrackByContractAndTokenId,
  getTrackByL2Token,
} from "@/utils/api/tracks";
import { getRequestSession } from "@/utils/api/session";

// Constants
import { CATALOG_PROD_URL } from "./constants/links";

// Types
import type { Tracks } from "@/gql/types/__generated__/hasura/graphql";
import { type NextRequest, NextResponse } from "next/server";
import type { RecursivePartial } from "@/types/misc";

const redirectToRecord = async (
  request: NextRequest,
  getTrackUtil: (
    params: Record<string, string>,
  ) => Promise<RecursivePartial<Tracks> | undefined>,
  getParams: Record<string, string>,
) => {
  try {
    const track = await getTrackUtil(getParams);
    const { artist, id, short_url } = track || {};
    if (id) {
      return NextResponse.redirect(
        new URL(`/${artist?.handle}/track/${short_url}`, request.url),
      );
    }
  } catch (error) {
    console.error(error);
    return NextResponse.next();
  }
};

const shouldSkipProcessing = (pathname: string) => {
  const dynamicallyExcludedPaths = [
    "/admin",
    "/dashboard",
    "/upload",
    "/onboard",
    "/settings/profile",
    "/settings/account",
    "/notifications",
  ];

  return dynamicallyExcludedPaths.some((path) => pathname.startsWith(path));
};

// block Apache Struts-style attacks (from a PayPal PCI compliance vulnerability report)
// Hoisted sets/regex to avoid per-request allocations
const SUSPICIOUS_PARAM_NAMES = new Set(["debug", "expression", "command"]);
const OGNL_PATTERNS = [
  /#_memberAccess/i,
  /allowStaticMethodAccess/i,
  /@java\.lang\.Runtime/i,
  /getRuntime\(\)\.exec/i,
  /java\.lang\.System/i,
  /ProcessBuilder/i,
  /Class\.forName/i,
  /Method\.invoke/i,
  /\bognl\b/i,
  /\bstruts2\b/i,
  /\bxwork\b/i,
];

const isStrutsAttack = (request: NextRequest): boolean => {
  const { pathname, searchParams } = request.nextUrl;

  // block .action endpoints (case-insensitive)
  if (pathname.toLowerCase().endsWith(".action")) return true;

  // scan all params for suspicious names or OGNL-style payloads
  for (const [key, value] of searchParams) {
    if (!value) continue;
    if (
      SUSPICIOUS_PARAM_NAMES.has(key) ||
      OGNL_PATTERNS.some((pattern) => pattern.test(value))
    ) {
      return true;
    }
  }

  return false;
};

export const middleware = async (request: NextRequest) => {
  console.log("middleware", request.nextUrl.pathname);

  // Security: Block Struts-style attacks
  if (isStrutsAttack(request)) {
    // Gate logging to non-production and avoid logging PII like IP/UA
    if (process.env.NODE_ENV !== "production") {
      console.warn("Blocked potential Struts-like payload", {
        pathname: request.nextUrl.pathname,
        // Log only the set of param keys to avoid sensitive values
        paramKeys: Array.from(new Set(request.nextUrl.searchParams.keys())),
      });
    }
    return new NextResponse("Forbidden", { status: 403 });
  }

  const splitPath = request.nextUrl.pathname.split("/").slice(1);
  const url = new URL(request.url);
  const pathname = url.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  // allow .well-known paths to pass through
  if (pathname.startsWith("/.well-known")) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (shouldSkipProcessing(pathname)) {
    // going directly to /upload /admin /dashboard etc
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Redirect only catalog.radio root page to catalog.works
  const shouldRedirectToCatalogWorks =
    ["catalog.radio", "beta.catalog.works"].includes(url.hostname) &&
    pathname === "/";

  if (shouldRedirectToCatalogWorks) {
    return NextResponse.redirect(new URL(CATALOG_PROD_URL));
  }

  // handler for /chain/:chainId/token/:l2ContractAddress/:l2TokenId
  if (splitPath[0] === "chain" && splitPath.length === 5) {
    const [, chainId, , l2ContractAddress, l2TokenId] = splitPath;
    const cosign = await getTrackByL2Token({
      chainId,
      l2ContractAddress,
      l2TokenId,
    });
    const { l1_token_address, l1_token_id } = cosign || {};
    return redirectToRecord(request, getTrackByContractAndTokenId, {
      contractAddress: l1_token_address as `0x${string}`,
      tokenId: l1_token_id as string,
    });
  }

  // handler for /contract/:contractAddress/:tokenId
  if (splitPath[0] === "contract" && splitPath.length === 3) {
    const [contractAddress, tokenId] = splitPath.slice(1);
    return redirectToRecord(request, getTrackByContractAndTokenId, {
      contractAddress,
      tokenId,
    });
  }

  // redirect logged in users from root path (about page) to /home
  if (pathname === "/") {
    const session = await getRequestSession(request);
    if (session?.address) {
      return NextResponse.redirect(new URL("/home", request.url));
    }
  }

  // handler for /:handle/:shortUrl
  // this was temporarily removed, but should be added back in at the page level

  return NextResponse.next({ request: { headers: requestHeaders } });
};

export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - api (API routes)
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   * - assets (public/assets folder)
   */
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|_vercel|assets).*)",
    "/.well-known/:path*",
  ],
};
