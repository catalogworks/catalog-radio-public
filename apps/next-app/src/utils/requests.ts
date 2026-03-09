// Utils
import { print } from "graphql";

// Types
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type { ExecutionResult } from "graphql";
import type { z } from "zod";

const decorateHeaders = ({
  jwt,
  adminSecret,
}: { jwt?: string | null; cache?: RequestCache; adminSecret?: string }) => ({
  "Content-Type": "application/json",
  ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
  ...(adminSecret ? { "x-hasura-admin-secret": adminSecret } : {}),
});

interface GqlRequestArgs<TResult, TVariables> {
  operation: TypedDocumentNode<TResult, TVariables>;
  vars?: TVariables extends Record<string, never> ? undefined : TVariables;
  jwt?: string | null;
  adminSecret?: string;
  cache?: RequestCache;
  revalidate?: number; // # of seconds until the cache becomes stale
}

export const makeGqlRequest = async <TResult, TVariables>(
  args: GqlRequestArgs<TResult, TVariables>,
  url = process.env.CATALOG_PROD_HASURA_API_URL as string,
): Promise<ExecutionResult<TResult>> => {
  const { operation, vars, jwt, adminSecret, cache, revalidate } = args;
  const headers = decorateHeaders({ jwt, adminSecret });
  const variables = vars ?? undefined;
  const body = JSON.stringify({ query: print(operation), variables });
  const next = revalidate ? { revalidate } : undefined;

  const response = await fetch(url, {
    method: "POST",
    headers,
    body,
    cache: cache ?? undefined,
    next,
  });

  if (!response.ok) {
    throw new Error(
      `makeGqlRequest() response was not ok: ${response.statusText}`,
    );
  }

  const jsonResponse = await response.json();

  // Check for GraphQL errors
  if (jsonResponse.errors && jsonResponse.errors.length > 0) {
    console.error(jsonResponse.errors);
    throw new Error(jsonResponse.errors[0].message);
  }

  return jsonResponse;
};

export const validateRequestBody = async <T>({
  body,
  schema,
  errorContext,
}: {
  body: T;
  schema: z.ZodSchema<T>;
  errorContext: string;
}) => {
  const parsedBody = schema.safeParse(body);
  if (parsedBody.success) return;

  const { message } = parsedBody.error.issues[0];
  console.error(`❌ error validating form data for ${errorContext}`);
  console.error(message);
  throw new Error(message);
};
