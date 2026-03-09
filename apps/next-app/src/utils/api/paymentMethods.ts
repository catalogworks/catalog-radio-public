"use server";
import "server-only";

// Types
import {
  GetUserPaymentMethodDocument,
  type GetUserPaymentMethodQuery,
} from "@/gql/types/__generated__/hasura/graphql";

// Utils
import { makeGqlRequest } from "../requests";

export const getUserPaymentMethod = async (
  userId: string,
  jwt: string,
): Promise<
  GetUserPaymentMethodQuery["user_payment_methods_by_pk"] | undefined
> => {
  const res = await makeGqlRequest({
    operation: GetUserPaymentMethodDocument,
    vars: { userId },
    jwt,
  });
  return res.data?.user_payment_methods_by_pk;
};
