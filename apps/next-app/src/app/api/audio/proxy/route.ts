// Utils
import { getFilebaseUrl } from "@/utils/links";

// Types
import type { NextRequest } from "next/server";

// Arweave gateways to try in order (primary first, then fallbacks)
const ARWEAVE_GATEWAYS = [
  "https://gateway.irys.xyz",
  "https://gateway.irysnetwork.com",
];

function getArweaveUrls(hash: string): string[] {
  // Normalize the hash (remove ar:// prefix if present)
  const normalizedHash = hash.startsWith("ar://") ? hash.slice(5) : hash;
  return ARWEAVE_GATEWAYS.map((gateway) => `${gateway}/${normalizedHash}`);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const hash = searchParams.get("hash");
  const type = searchParams.get("type");

  if (!hash) {
    return new Response("Missing hash", { status: 400 });
  }

  // Forward the "Range" header to support partial content requests
  const headers: HeadersInit = {};
  const range = req.headers.get("Range");
  if (range) {
    headers.Range = range;
  }

  // For IPFS, use Filebase directly (no fallback needed)
  if (type === "ipfs") {
    const audioUrl = getFilebaseUrl(hash);
    const audioResponse = await fetch(audioUrl, { headers });

    if (!audioResponse.ok) {
      return new Response(
        `Failed to fetch audio: ${audioResponse.statusText}`,
        { status: audioResponse.status },
      );
    }

    return new Response(audioResponse.body, {
      status: audioResponse.status,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Range",
        "Access-Control-Expose-Headers": "Content-Range, Accept-Ranges",
        "Content-Type":
          audioResponse.headers.get("Content-Type") || "audio/mpeg",
        "Accept-Ranges": "bytes",
        "Content-Length": audioResponse.headers.get("Content-Length") || "",
        "Content-Range": audioResponse.headers.get("Content-Range") || "",
      },
    });
  }

  // For Arweave, try each gateway in order until one succeeds
  const arweaveUrls = getArweaveUrls(hash);
  const errors: string[] = [];

  for (const audioUrl of arweaveUrls) {
    try {
      console.log(`[audio-proxy] Trying: ${audioUrl}`);
      const audioResponse = await fetch(audioUrl, { headers });

      if (audioResponse.ok) {
        console.log(`[audio-proxy] Success: ${audioUrl}`);
        // Stream the response body directly to the client
        return new Response(audioResponse.body, {
          status: audioResponse.status,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Range",
            "Access-Control-Expose-Headers": "Content-Range, Accept-Ranges",
            "Content-Type":
              audioResponse.headers.get("Content-Type") || "audio/mpeg",
            "Accept-Ranges": "bytes",
            "Content-Length": audioResponse.headers.get("Content-Length") || "",
            "Content-Range": audioResponse.headers.get("Content-Range") || "",
          },
        });
      }

      const errorMsg = `${audioUrl}: ${audioResponse.status} ${audioResponse.statusText}`;
      console.log(`[audio-proxy] Failed: ${errorMsg}`);
      errors.push(errorMsg);
    } catch (error) {
      const errorMsg = `${audioUrl}: ${error instanceof Error ? error.message : "Unknown error"}`;
      console.log(`[audio-proxy] Error: ${errorMsg}`);
      errors.push(errorMsg);
    }
  }

  // All gateways failed
  console.log(`[audio-proxy] All gateways failed:`, errors);
  return new Response("Failed to fetch audio from all gateways", {
    status: 502,
  });
}
