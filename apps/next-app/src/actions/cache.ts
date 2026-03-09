"use server";

// Utils
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Types
import type { AllocatedRelease } from "@/types/collaborators";

export const clearCacheAndRedirectForRelease = async (
  idOrHandle: string,
  shortURL: string,
  isPrivate: boolean,
  originalShortURL?: string,
  jobId?: string,
  isEditing?: boolean,
  originalReleaseData?: AllocatedRelease,
) => {
  // note: this function currently invalidates all the routes in the client-side Router Cache.
  // This behavior is (supposedly) temporary and will be updated in the future (by NextJS) to
  // apply only to the specific path. (note: not entirely sure if this is true)
  // see: https://nextjs.org/docs/app/api-reference/functions/revalidatePath
  if (originalShortURL) {
    revalidatePath(`/${idOrHandle}/edit/${originalShortURL}`);
    revalidatePath(`/${idOrHandle}/release/${originalShortURL}`);
  }
  revalidatePath(`/${idOrHandle}/edit/${shortURL}`);
  revalidatePath(`/${idOrHandle}/release/${shortURL}`);
  revalidatePath(`/${idOrHandle}`);
  if (jobId && isPrivate) {
    let url = `/${idOrHandle}/edit/${shortURL}/confirmation?jobId=${jobId}`;
    if (isEditing) {
      url += "&isEditing=true";
    }
    redirect(url);
  } else {
    if (isEditing && !originalReleaseData?.is_hidden_by_artist) {
      // when editing a release that was public and is still public, we
      // go directly to the release page
      redirect(`/${idOrHandle}/release/${shortURL}`);
    } else {
      // we're uploading a public release for the first time, so show confirmation screen
      redirect(`/${idOrHandle}/edit/${shortURL}/confirmation`);
    }
  }
};

export const revalidateProfilePage = async (handle: string) => {
  revalidatePath(`/${handle}`, "page");
};

export const revalidatePathname = async (pathname: string) => {
  revalidatePath(pathname);
};
