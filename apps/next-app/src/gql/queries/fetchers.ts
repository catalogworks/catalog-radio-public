// Utils
import { makeGqlRequest } from "@/utils/requests";

// Types
import {
  GetUserByIdDocument,
  type SearchUsersByHandleAndNameQueryVariables,
  type GetUserByIdQueryVariables,
  SearchArtistsByNameDocument,
  type SearchArtistsByNameQueryVariables,
  SearchUsersByHandleAndNameDocument,
} from "../types/__generated__/hasura/graphql";

let jwt: string | null;

if (typeof window !== "undefined") {
  jwt = localStorage.getItem("hasuraJwt");
}

export const searchArtistsByNameFetcher = async (
  vars: SearchArtistsByNameQueryVariables,
) => {
  return makeGqlRequest({
    operation: SearchArtistsByNameDocument,
    vars,
  });
};

export const searchUsersByHandleAndNameFetcher = async (
  vars: SearchUsersByHandleAndNameQueryVariables,
) => {
  return makeGqlRequest({
    operation: SearchUsersByHandleAndNameDocument,
    vars,
  });
};

export const getUserByIdFetcher = (vars: GetUserByIdQueryVariables) => {
  return makeGqlRequest({ operation: GetUserByIdDocument, vars });
};
