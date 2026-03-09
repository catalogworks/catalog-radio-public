// Utils
import { isAddress } from "viem";

// Constants
import { emailSchema } from "@/constants/forms/upload/collaborators";

export const isEmail = (email: string) => {
  if (!email.includes("@")) return false;
  try {
    emailSchema.parse(email);
    return true;
  } catch (_e) {
    return false;
  }
};

// amount should be formatted as dollars, and roundUp will optionally round up to the nearest cent
export const formatUsd = (amount?: number | null, roundUp = false) => {
  if (!amount) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(roundUp ? Math.ceil(amount * 100) / 100 : amount);
};

export const formatCrcSalesToUsd = (
  amount: number,
): { sales: number; formattedSales: string } => {
  const amountBase10 = amount / 1e6;
  return {
    sales: amountBase10,
    formattedSales: amountBase10
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amountBase10)
      : "$0",
  };
};

export const shortenText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
};

// [hours:]minutes:seconds
export const formatSoundBarTime = (timeInSeconds: number) => {
  const hours = Math.floor(timeInSeconds / 3600);
  const minutes = Math.floor((timeInSeconds % 3600) / 60);
  const seconds = Math.floor(timeInSeconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export const truncateAddress = (address: string) => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const constructShortUrl = (value: string) => {
  return value
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase();
};

export const getTracksText = (numTracks?: number) =>
  !numTracks || numTracks === 1 ? " track" : " tracks";

export const getDisplayName = (name: string) =>
  isAddress(name) ? name.slice(0, 6) : name;
