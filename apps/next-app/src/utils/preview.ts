// Constants
import { previewRedis } from "@/constants/redis";

export const getPreview = async (hash: string) => {
  try {
    return await previewRedis.get(hash);
  } catch (error) {
    console.error("Error fetching release:", error);
    throw new Error("Failed to fetch release data.");
  }
};
