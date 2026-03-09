"use server";
import "server-only";

// Utils
import { makeGqlRequest } from "../requests";

// Types
import { GetAllCatalogSelectsDocument } from "@/gql/types/__generated__/hasura/graphql";
import type { CatalogSelectsRecord } from "@/types/selectors";

export const getAllCatalogSelects = async () => {
  const res = await makeGqlRequest({
    operation: GetAllCatalogSelectsDocument,
    adminSecret: process.env.CATALOG_PROD_HASURA_ADMIN_SECRET,
  });
  return res.data?.catalog_selects as CatalogSelectsRecord[];
};
