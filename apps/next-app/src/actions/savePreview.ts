"use server";

// Constants
import { previewRedis } from "@/constants/redis";

// Utils
import crypto from "crypto";

// Types
import type { Releases } from "@/gql/types/__generated__/hasura/graphql";

export const savePreview = async (formattedFormValues: Partial<Releases>) => {
  const hash = crypto
    .createHash("sha1")
    .update(JSON.stringify(formattedFormValues))
    .digest("hex");
  try {
    await previewRedis.set(hash, JSON.stringify(formattedFormValues), {
      ex: 60 * 60 * 24, // 24 HOURS
    });
    return { hash };
  } catch (error) {
    console.error("Error saving to Redis:", error);
    return { message: "Error saving preview" };
  }
};
