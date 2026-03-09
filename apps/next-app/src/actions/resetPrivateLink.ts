"use server";

// Types
import type { DashboardRelease } from "@/types/selectors";
import type { Address } from "viem";

// Utils
import {
  checkPrivateUrlConflicts,
  updatePrivateUrlForRelease,
} from "@/utils/api/releases";
import { randomBytes } from "crypto";

/**
 * Generates a random alphanumeric suffix for private URLs
 * @param length - The length of the random suffix (default: 8)
 * @returns A random alphanumeric string
 */
const generateRandomSuffix = (length = 8): string => {
  return randomBytes(Math.ceil(length / 2))
    .toString("hex")
    .slice(0, length);
};

const generatePrivateURL = async (
  shortUrl: string,
  userId: Address,
): Promise<string> => {
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const suffix = generateRandomSuffix();
    const privateUrl = `${shortUrl}${suffix}`;

    // Check if this private URL conflicts with existing ones in the database
    const res = await checkPrivateUrlConflicts(userId, [privateUrl]);

    if (!res.existingPrivateUrls) {
      throw new Error("could not generate private url");
    }

    const conflictingUrls = res.existingPrivateUrls;

    // Check if it conflicts with URLs already assigned in this batch
    if (!conflictingUrls.has(privateUrl)) {
      return privateUrl;
    }

    attempts++;
  }

  // Fallback: use timestamp if we can't generate a unique URL after maxAttempts
  const timestampSuffix = Math.floor(Date.now() / 1000).toString();
  return `${shortUrl}${timestampSuffix}`;
};

export const resetPrivateLink = async (release: DashboardRelease) => {
  // use same logic as backend to generate
  try {
    const privateUrl = await generatePrivateURL(
      release.short_url,
      release.creator.id as Address,
    );

    await updatePrivateUrlForRelease(release.id, privateUrl);

    return { success: true, privateUrl };
  } catch (_e) {
    return { success: false };
  }
};
