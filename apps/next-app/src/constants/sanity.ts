// Utils
import { groq } from "next-sanity";

const assertValue = <T>(v: T | undefined, errorMessage: string): T => {
  if (v === undefined) throw new Error(errorMessage);
  return v;
};

const postFields = groq`
  title,
  excerpt,
  coverImage,
  "author": author->{name, picture, accountAddress},
`;

export const postBySlugQuery = groq`
*[_type == "post" && slug.current == $slug][0] {
  ${postFields}
}
`;

export const useCdn = false;

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

// see https://www.sanity.io/docs/api-versioning for how versioning works
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2023-06-21";
