// Constants
import {
  HOME_PAGE,
  PROFILE_PAGE,
  RELEASE_PAGE,
  TRACK_PAGE,
  SETTINGS_PAGE,
  CREATOR_DASHBOARD_PAGE,
  ABOUT_PAGE,
  SIGNUP_PAGE,
  TAGS_PAGE,
  ADMIN_PAGE,
  RELEASE_EDIT_PAGE,
  RELEASE_UPLOAD_PAGE,
  RELEASE_PREVIEW_PAGE,
  RELEASE_UPLOAD_CONFIRMATION_PAGE,
  TRACK_PREVIEW_PAGE,
  LEGACY_TRACK_PAGE,
  ADMIN_INVITE_PAGE,
  ADMIN_CATALOG_SELECTS_PAGE,
  ADMIN_FEATURED_PAGE,
  ADMIN_CHORUS_PAGE,
  NOTIFICATIONS_PAGE,
  FEED_PAGE,
  EXPLORE_PAGE,
  type MixpanelPage,
} from "@/constants/mixpanel";

/**
 * Determines the page name based on the pathname segments
 * @param pathname - The pathname to analyze (e.g. "/dashboard" or "/user/release/123")
 * @returns The corresponding MixpanelPage name or undefined if no match
 */
export const getPageName = (pathname: string): MixpanelPage | undefined => {
  const segments = pathname.split("/").filter(Boolean);

  switch (segments.length) {
    case 0:
      return ABOUT_PAGE;
    case 1:
      switch (segments[0]) {
        case "dashboard":
          return CREATOR_DASHBOARD_PAGE;
        case "upload":
          return RELEASE_UPLOAD_PAGE;
        case "home":
          return HOME_PAGE;
        case "about":
          return ABOUT_PAGE;
        case "signup":
          return SIGNUP_PAGE;
        case "tags":
          return TAGS_PAGE;
        case "admin":
          return ADMIN_PAGE;
        case "notifications":
          return NOTIFICATIONS_PAGE;
        case "feed":
          return FEED_PAGE;
        case "explore":
          return EXPLORE_PAGE;
        default:
          return PROFILE_PAGE;
      }
    case 2:
      switch (segments[0]) {
        case "settings":
          return SETTINGS_PAGE;
        case "admin":
          switch (segments[1]) {
            case "invite":
              return ADMIN_INVITE_PAGE;
            case "chorus":
              return ADMIN_CHORUS_PAGE;
            default:
              return undefined;
          }
        default:
          return undefined;
      }
    case 3:
      switch (segments[0]) {
        case "admin":
          switch (segments[1]) {
            case "dashboard":
              switch (segments[2]) {
                case "catalog-selects":
                  return ADMIN_CATALOG_SELECTS_PAGE;
                case "featured":
                  return ADMIN_FEATURED_PAGE;
                default:
                  return undefined;
              }
            default:
              return undefined;
          }
        default:
          switch (segments[1]) {
            case "release":
              return RELEASE_PAGE;
            case "track":
              return LEGACY_TRACK_PAGE;
            case "edit":
              return RELEASE_EDIT_PAGE;
            case "preview":
              return RELEASE_PREVIEW_PAGE;
            default:
              return undefined;
          }
      }
    case 4:
      switch (segments[1]) {
        case "edit":
          switch (segments[3]) {
            case "confirmation":
              return RELEASE_UPLOAD_CONFIRMATION_PAGE; // also used by the upload flow
            default:
              return undefined;
          }
        default:
          return undefined;
      }
    case 5:
      switch (segments[1]) {
        case "preview":
          return segments[3] === "track" ? TRACK_PREVIEW_PAGE : undefined;
        case "release":
          return segments[3] === "track" ? TRACK_PAGE : undefined;
        default:
          return undefined;
      }
    default:
      return undefined;
  }
};

// Returns true if on the /[handle]/preview/[releaseShortUrl] or /[handle]/preview/[releaseShortUrl]/track/[trackShortUrl] routes
export const getIsPreviewRoute = (headers: Headers) => {
  const path = headers.get("x-pathname");
  const page = getPageName(path ?? "") ?? "";
  return [RELEASE_PREVIEW_PAGE, TRACK_PREVIEW_PAGE].includes(page);
};
