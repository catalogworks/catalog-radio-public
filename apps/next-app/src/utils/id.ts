// Types
import type { UUID } from "@/types/misc";

/**
 * Generates a UUID v4 using cryptographically secure methods.
 * Falls back gracefully for environments with limited crypto API support.
 * @returns {string} A UUID v4 string (e.g., "550e8400-e29b-41d4-a716-446655440000")
 */
export function generateUUID(): UUID {
  // Primary method: Use native crypto.randomUUID if available
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    try {
      return crypto.randomUUID();
    } catch (error) {
      console.warn("crypto.randomUUID() failed, switching to fallback", error);
    }
  }

  // Fallback: Use crypto.getRandomValues for broader support (iOS 11+, modern browsers)
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    // Generate a UUID v4 (RFC 4122) using crypto.getRandomValues
    // Format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // Set version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // Set variant
    return `${bytesToHex(bytes.subarray(0, 4))}-${bytesToHex(bytes.subarray(4, 6))}-${bytesToHex(bytes.subarray(6, 8))}-${bytesToHex(bytes.subarray(8, 10))}-${bytesToHex(bytes.subarray(10, 16))}` as UUID;
  }

  throw new Error("No secure random number generator available");
}

/**
 * Converts a byte array to a hex string.
 * @param {Uint8Array} bytes - Array of bytes to convert
 * @returns {string} Hexadecimal string
 */
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
