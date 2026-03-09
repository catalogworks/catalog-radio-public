"use server";

// Constants
import { AddUserPaymentMethodDocument } from "@/gql/types/__generated__/hasura/graphql";

// Types
import type { PaymentMethod } from "@/types/paymentMethods";
import type { Address } from "viem";

// Utils
import { makeGqlRequest } from "@/utils/requests";

export const savePaymentMethod = async (
  {
    vaultId,
    customerId,
    paymentMethod,
    userId,
  }: {
    vaultId?: string;
    userId: Address;
    customerId?: string;
    paymentMethod: PaymentMethod;
  },
  jwt: string,
) => {
  await makeGqlRequest({
    operation: AddUserPaymentMethodDocument,
    vars: {
      userId,
      userPaymentMethod: {
        user_id: userId,
        default_payment_method: paymentMethod,
        paypal_vault_id: vaultId,
        paypal_customer_id: customerId,
      },
    },
    jwt,
  });
};
