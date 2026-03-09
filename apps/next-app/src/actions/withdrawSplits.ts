"use server";

// Utils
import { getChainForEnv } from "@/utils/chains";
import { generateUUID } from "@/utils/id";

// Types
import type { Address } from "viem";

export const withdrawSplits = async (
  userId: Address,
  jwt: string,
  splitAddresses: Address[],
): Promise<string> => {
  const chain = getChainForEnv();

  try {
    const form = new FormData();
    form.append("userId", userId);
    form.append("uuid", generateUUID());
    form.append("chainId", chain.id.toString());
    form.append("splitAddresses", JSON.stringify(splitAddresses));

    const response = await fetch(
      `${process.env.REST_API_URL as string}/api/v2/distributeSplits`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: form,
      },
    );

    if (!response.ok) {
      throw new Error("Failed to distribute splits");
    }
    const data = await response.json();

    if (data.jobId) {
      return data.jobId;
    }
    throw new Error("no job id returned");
  } catch (error) {
    console.error("Error distributing splits", error);
    throw error;
  }
};
