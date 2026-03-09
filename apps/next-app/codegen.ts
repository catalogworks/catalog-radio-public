"use server";
import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: {
    [`${process.env.CATALOG_PROD_HASURA_API_URL}`]: {
      headers: {
        "x-hasura-admin-secret": process.env
          .CATALOG_PROD_HASURA_ADMIN_SECRET as string,
      },
    },
  },
  documents: ["src/gql/**/*.gql"],
  ignoreNoDocuments: true, // for better experience with the watcher
  generates: {
    "./src/gql/types/__generated__/hasura/graphql.ts": {
      plugins: ["typescript", "typescript-operations", "typed-document-node"],
      config: {
        useTypeImports: true,
        skipTypename: true,
        enumsAsTypes: false,
      },
    },
  },
};

export default config;
