// Utils
import { setContext, captureException } from "@sentry/nextjs";
import { generateUUID } from "@/utils/id";

// Types
import type { Returned7702Signature } from "@/hooks/use7702Upgrade";

const REST_API_URL = process.env.REST_API_URL;

interface Sanitized7702Signature {
  address: string;
  chainId: string;
  nonce: string;
  r: string;
  s: string;
  v: string;
  yParity: string;
}

/**
 * Sanitizes the 7702 signature data for JSON serialization
 * @param signature - The signature object returned from the useSign7702Authorization hook
 * @returns {Sanitized7702Signature} - Returns a sanitized version of the signature
 */
const sanitize7702Signature = (
  signature: Returned7702Signature,
): Sanitized7702Signature => {
  // ensure all values are strings
  return {
    address: signature.address,
    chainId: signature.chainId.toString(),
    nonce: signature.nonce.toString(),
    r: signature.r.toString(),
    s: signature.s.toString(),
    v: signature.v?.toString() || "0",
    yParity: signature.yParity?.toString() || "0",
  };
};

/**
 * Creates a job on the REST-API to execute a 7702 upgrade on behalf of a user.
 * @param userId - The userId / wallet address to be upgraded
 * @param jwt - The JWT token for the user
 * @param signature - The 7702 signature returned from the useSign7702Authorization hook
 * @param chainId - The chain ID of the network where the upgrade is to be executed
 * @returns {Promise<string>} - Returns the jobId of the created job
 * @throws {Error} - If the job creation fails, an error is thrown
 */
export const create7702UpgradeJob = async (
  userId: string,
  jwt: string,
  signature: Returned7702Signature,
  chainId: number,
) => {
  try {
    const sanitizedSig = sanitize7702Signature(signature);
    const body = {
      userId: userId,
      upgradingAddress: userId,
      upgradeSignature: sanitizedSig,
      uuid: generateUUID(),
      chainId: chainId,
    };

    const res = await fetch(`${REST_API_URL}/api/v2/submit7702Upgrade`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: body.userId,
        upgradingAddress: body.upgradingAddress,
        upgradeSignature: {
          address: body.upgradeSignature.address,
          chainId: body.upgradeSignature.chainId,
          nonce: body.upgradeSignature.nonce,
          r: body.upgradeSignature.r,
          s: body.upgradeSignature.s,
          v: body.upgradeSignature.v,
          yParity: body.upgradeSignature.yParity,
        },
        uuid: body.uuid,
        chainId: body.chainId,
      }),
    });
    if (!res.ok) {
      throw new Error("Failed to create 7702 upgrade job");
    }
    const { jobId } = await res.json();
    return jobId;
  } catch (error) {
    console.error(
      `❌ error creating 7702 upgrade job (userId: ${userId}): `,
      error,
    );
    setContext("userId", { userId });
    captureException(error);
    throw error;
  }
};
