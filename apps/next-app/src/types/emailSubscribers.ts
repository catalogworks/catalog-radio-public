export type EmailSubscribersErrorResponse = {
  success: false;
  error: string;
};
export type EmailSubscribersSuccessResponse = string;

export type EmailSubscribersResponse =
  | EmailSubscribersErrorResponse
  | EmailSubscribersSuccessResponse;
