"use server";
import "server-only";

// Constants
import { IS_PROD_ENV } from "@/constants/env";

// Types
import type { CatalogRestApiPayload, ReleaseInfo } from "@/types/discord";
import type { RELEASE_VISIBILITY } from "@/constants/release";
import type { AuthenticatedUser } from "@/types/selectors";
import type { UploadReleaseJobData } from "@/types/jobs";
import type { ISession } from "@/utils/api/session";

// Utils
import { getChainIdForEnv } from "@/utils/chains";

const CATALOG_ALERTS_URL = process.env.CATALOG_ALERTS_URL;

export const notifyDiscordUpload = async (
  jobData: UploadReleaseJobData,
  visibility: RELEASE_VISIBILITY,
  user: AuthenticatedUser | ISession,
) => {
  const handle = user?.handle;
  const profileLink = `https://${IS_PROD_ENV ? "" : "dev."}catalog.works/${handle}`;
  const releaseLink = `${profileLink}/release/${jobData.shortURL}`;
  const numberOfTracks = jobData.tracks.length;
  const title = jobData.title;
  const artist = user?.name;
  const releaseType = jobData.type;
  const releaseDate = jobData.releaseDate;

  const release: ReleaseInfo = {
    profileLink,
    releaseLink,
    numberOfTracks,
    visibility,
    title,
    artist: artist || "",
    releaseType: releaseType || "Single",
    releaseDate,
  };

  const endpoint = "/editRelease";
  const category = "Uploaded Release";

  const payload: CatalogRestApiPayload = {
    release,
    endpoint,
    category,
    hasuraError: false,
    notifyEng: false,
    chainId: getChainIdForEnv(),
  };

  try {
    const res = await fetch(`${CATALOG_ALERTS_URL}/catalogRestApi`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "content-type": "application/json",
      },
    });
    if (!res.ok) {
      console.error("Error sending alert");
    }
  } catch (e) {
    console.error("Error sending alert", e);
  }
};
