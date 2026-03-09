type ErrorCodes = {
  [code: string]: string;
};

export const ARTWORK_UUID = "ARTWORK";

export const REST_API_DOWN = "REST_API_DOWN";

export type UploadErrorCode =
  | "INVALID_AUDIO_FILE_TYPE"
  | "INVALID_IMAGE_FILE_TYPE"
  | "FAILED_TO_SAVE_FILES"
  | "UNKNOWN_ERROR"
  | "JOB_ALREADY_EXISTS"
  | "ERROR_WRITING_TO_DB"
  | "ERROR_UPLOADING_TO_ARWEAVE"
  | "ERROR_FUNDING_ARWEAVE"
  | "REST_API_DOWN"
  | "JOB_TIMED_OUT";

export const UPLOAD_ERROR_CODES: ErrorCodes = {
  INVALID_AUDIO_FILE_TYPE: "Error uploading ",
  INVALID_IMAGE_FILE_TYPE: "Error uploading",
  FAILED_TO_SAVE_FILES: "Error uploading",
  UNKNOWN_ERROR: "Error uploading",
  JOB_ALREADY_EXISTS: "Error uploading",
  ERROR_WRITING_TO_DB: "Error uploading",
  ERROR_UPLOADING_TO_ARWEAVE: "Error uploading",
  ERROR_FUNDING_ARWEAVE: "Error uploading",
  REST_API_DOWN: "Error uploading",
  JOB_TIMED_OUT: "Error uploading",
};

export const NEXT_404 = "Error: NEXT_HTTP_ERROR_FALLBACK;404";

// /admin/invite error messages
export const DUPLICATE_EMAIL =
  'Uniqueness violation. duplicate key value violates unique constraint "users_pkey"';
export const DUPLICATE_HANDLE =
  'Uniqueness violation. duplicate key value violates unique constraint "users_handle_key"';

// Privy
export const EXITED_AUTH_FLOW = "exited_auth_flow";
export const EXITED_UPDATE_FLOW = "exited_update_flow";
export const CONNECT_WALLET_ERROR = "generic_connect_wallet_error";
