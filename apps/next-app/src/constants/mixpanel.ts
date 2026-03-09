// Events
export const LOG_IN = "Log in";
export const SIGN_UP = "Sign up";
export const SHARE_ON_X_BUTTON_PRESSED = "Share on X button pressed";
export const DOWNLOAD_BUTTON_PRESSED = "Download button pressed";
export const FOLLOW_BUTTON_PRESSED = "Follow button pressed";
export const C2_ACCESS_REQUESTED = "C2 access requested";
export const RELEASE_SAVED = "Release saved";
export const LINK_CLICKED = "Link clicked";
export const EMAIL_SUBSCRIPTION_CLICKED = "Email subscription clicked";
export const CUSTOMIZE_RELEASE_BG_ART_BUTTON_CLICKED =
  "Customize release background artwork button clicked";
export const CUSTOMIZE_RELEASE_EDIT_BUTTON_CLICKED =
  "Customize release edit button clicked";
export const CUSTOMIZE_RELEASE_COLOR_PICKER_BUTTON_CLICKED =
  "Customize release color picker button clicked";
export const CUSTOM_RELEASE_COLOR_PICKED = "Custom release color picked";
export const CUSTOMIZE_RELEASE_BG_BLUR_BUTTON_CLICKED =
  "Customize release bg blur button clicked";
export const CUSTOMIZE_RELEASE_SAVE_BUTTON_CLICKED =
  "Customize release save button clicked";
export const CUSTOMIZE_RELEASE_RESET_BUTTON_CLICKED =
  "Customize release reset button clicked";
export const CUSTOMIZE_RELEASE_CLOSE_BUTTON_CLICKED =
  "Customize release close button clicked";

// Signup
export const ARTIST_SIGNUP = "Artist signup";
export const LABEL_SIGNUP = "Label signup";
export const LISTENER_SIGNUP = "Listener signup";
export const ARTIST_SIGNUP_COMPLETED = "Artist onboarding completed";
export const LABEL_SIGNUP_COMPLETED = "Label onboarding completed";
export const LISTENER_SIGNUP_COMPLETED = "Listener onboarding completed";
export type SignupEvent =
  | typeof ARTIST_SIGNUP
  | typeof LABEL_SIGNUP
  | typeof LISTENER_SIGNUP;
export type OnboardingCompletedEvent =
  | typeof ARTIST_SIGNUP_COMPLETED
  | typeof LABEL_SIGNUP_COMPLETED
  | typeof LISTENER_SIGNUP_COMPLETED;

// Checkout flow
export enum PAYMENT_METHOD {
  CARD = "Card",
  PAYPAL = "PayPal",
  APPLE_PAY = "Apple Pay",
  USDC = "USDC",
}
export const CHECKOUT_PRICE_SUBMITTED = "Checkout price submitted";
export const CHECKOUT_CARD_DETAILS_SUBMITTED =
  "Checkout card details submitted";
export const CHECKOUT_SUCCESSFUL = "Checkout successful";

// Pages
export const HOME_PAGE = "Home Page";
export const ABOUT_PAGE = "About Page";
export const SIGNUP_PAGE = "Signup Page";
export const PROFILE_PAGE = "Profile Page";
export const RELEASE_PAGE = "Release Page";
export const EXPLORE_PAGE = "Explore Page";
export const FEED_PAGE = "Following Page";
export const TRACK_PAGE = "Track Page";
export const LEGACY_TRACK_PAGE = "Legacy Track Page";
export const TAGS_PAGE = "Tags Page";
export const RELEASE_UPLOAD_PAGE = "Upload Page";
export const RELEASE_EDIT_PAGE = "Edit Release Page";
export const RELEASE_PREVIEW_PAGE = "Preview Release Page";
export const TRACK_PREVIEW_PAGE = "Preview Track Page";
export const RELEASE_UPLOAD_CONFIRMATION_PAGE =
  "Release Upload Confirmation Page"; // also used by the edit flow
export const CREATOR_DASHBOARD_PAGE = "Creator Dashboard Page";
export const SETTINGS_PAGE = "Settings Page";
export const ADMIN_PAGE = "Admin Page";
export const ADMIN_INVITE_PAGE = "Admin Invite Page";
export const ADMIN_CATALOG_SELECTS_PAGE = "Admin Catalog Selects Page";
export const ADMIN_FEATURED_PAGE = "Admin Featured Page";
export const ADMIN_CHORUS_PAGE = "Admin Chorus Page";
export const NOTIFICATIONS_PAGE = "Notifications Page";

// Location
export const HEADER = "Header"; // site header
export const PROFILE_HEADER = "Profile header"; // profile page
export const RECORD_SUPPORTERS = "Record supporters"; // record page
export const SEARCH_BAR = "Search bar";
export const CHECKOUT_FLOW = "Checkout flow";
export const SHARE_DIALOG = "Share dialog";
export const UPLOAD_FORM = "Upload form"; // upload flow
export const UPLOAD_CONFIRMATION = "Upload confirmation"; // upload flow
export const TAG_CAROUSEL = "Tag carousel"; // home page
export const CATALOG_SELECTS = "Catalog Selects"; // home page
export const LINER_NOTES = "Liner Notes"; // home page
export const FOLLOWING_FEED = "Following Feed"; // home page
export const RECENTLY_RELEASED = "Recently released"; // home page
export const RECENTLY_SUPPORTED = "Recently supported"; // home page
export const SAVE_PROFILE_BUTTON = "Save profile button"; // signup flow
export const NOTIFICATIONS_LIST = "Notifications list"; // Notifications Page
export const SKIP_PROFILE_BUTTON = "Skip to profile button"; // signup flow
export type SignupCompletedLocation =
  | typeof SAVE_PROFILE_BUTTON
  | typeof SKIP_PROFILE_BUTTON;

// Music player
export const PLAYBACK_STARTED = "Playback started"; // excludes pause/resume
export const PLAY_COUNT_INCREMENTED = "Play count incremented"; // 30s of playback or track ended
export const PLAY_LIMIT_REACHED = "Play limit reached";
export const PLAY_LIMIT_SUPPORT_BUTTON_CLICKED =
  "Play limit support button clicked";

export type MixpanelPage =
  | typeof HOME_PAGE
  | typeof ABOUT_PAGE
  | typeof SIGNUP_PAGE
  | typeof PROFILE_PAGE
  | typeof RELEASE_PAGE
  | typeof TRACK_PAGE
  | typeof LEGACY_TRACK_PAGE
  | typeof TAGS_PAGE
  | typeof RELEASE_UPLOAD_PAGE
  | typeof RELEASE_UPLOAD_CONFIRMATION_PAGE
  | typeof RELEASE_EDIT_PAGE
  | typeof RELEASE_PREVIEW_PAGE
  | typeof TRACK_PREVIEW_PAGE
  | typeof CREATOR_DASHBOARD_PAGE
  | typeof SETTINGS_PAGE
  | typeof ADMIN_PAGE
  | typeof ADMIN_INVITE_PAGE
  | typeof ADMIN_CATALOG_SELECTS_PAGE
  | typeof ADMIN_FEATURED_PAGE
  | typeof ADMIN_CHORUS_PAGE
  | typeof FEED_PAGE
  | typeof EXPLORE_PAGE
  | typeof NOTIFICATIONS_PAGE;

export type MixpanelLocation =
  | typeof HEADER
  | typeof PROFILE_HEADER
  | typeof RECORD_SUPPORTERS
  | typeof CHECKOUT_FLOW
  | typeof SHARE_DIALOG
  | typeof UPLOAD_FORM
  | typeof UPLOAD_CONFIRMATION
  | typeof TAG_CAROUSEL
  | typeof CATALOG_SELECTS
  | typeof LINER_NOTES
  | typeof RECENTLY_RELEASED
  | typeof RECENTLY_SUPPORTED
  | typeof FOLLOWING_FEED
  | typeof NOTIFICATIONS_LIST
  | typeof SEARCH_BAR
  | SignupCompletedLocation;
