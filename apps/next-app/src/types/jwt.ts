export type User = {
  id: string;
  name: string;
  handle: string;
  email: string;
  description: string;
  picture_uri: string;
  isArtist: boolean;
  is_c2_artist: boolean;
  isCurator: boolean;
  isEmailVerified: boolean;
  accepts_system_emails: boolean;
  isAdmin: boolean;
  is_label: boolean;
};

export type HasuraClaims = {
  "x-hasura-user-id": string;
  "x-hasura-default-role": string;
  "x-hasura-allowed-roles": string[];
};

export type DecodedJwt = {
  user: User;
  userId: string;
  "https://hasura.io/jwt/claims": HasuraClaims;
  ia?: number;
};
