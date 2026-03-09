// Constants
import { REST_API_DOWN } from "@/constants/errors";

// Utils
import { getCRContractByUserId } from "@/utils/contracts";
import { getChainIdForEnv } from "@/utils/chains";
import { generateUUID } from "@/utils/id";

// Types
import type { Address } from "viem";

const REST_API_URL = process.env.REST_API_URL;

export const deployCRContractIfNeeded = async (
  artistId: Address,
  jwt: string,
): Promise<string | null> => {
  const existingCRC = await getCRContractByUserId(
    artistId.toLowerCase() as Address,
    getChainIdForEnv(),
  );

  if (!existingCRC) {
    // we don't have a CRC, so we need to deploy one
    const form = new FormData();
    form.append("uuid", generateUUID());
    form.append("chainId", getChainIdForEnv().toString());
    const response = await fetch(`${REST_API_URL}/api/v2/deployCRContract`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: form,
    });

    if (!response.ok) {
      if (response.status === 400) {
        const res = await response.json();
        throw new Error(res.errorCode || res.error);
      }

      throw new Error(REST_API_DOWN);
    }

    const data = await response.json();
    const { jobId } = data;
    return jobId;
  }
  return null;
};
