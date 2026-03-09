// Constants
import {
  MAX_USER_HANDLE_LENGTH,
  MIN_USER_HANDLE_LENGTH,
} from "@/constants/forms/minMax";
import { RESTRICTED_HANDLES } from "@/constants/forms/settings";

// Types
import type { ArtistSearchResult } from "@/types/users";

const getNumericalSuffic = (length = 4) =>
  Math.floor(Math.random() * 10 ** length)
    .toString()
    .padStart(length, "0");

export const generateBasicHandle = (name: string) => {
  let baseName = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "") // Remove all characters except a-z, 0-9, and dash
    .replace(/^-+|-+$/g, ""); // Remove leading and trailing dashes

  if (RESTRICTED_HANDLES.includes(baseName)) baseName += getNumericalSuffic();

  return baseName
    .slice(0, MAX_USER_HANDLE_LENGTH)
    .padEnd(MIN_USER_HANDLE_LENGTH, "0");
};

export const generateUniqueHandleWithRandomSuffix = (name: string) => {
  const basicHandle = generateBasicHandle(name);
  const availableSpace = MAX_USER_HANDLE_LENGTH - basicHandle.length;

  if (availableSpace < 1) return basicHandle.slice(0, MAX_USER_HANDLE_LENGTH);

  const digitCount = Math.min(availableSpace, 4);
  const randomDigits = getNumericalSuffic(digitCount);

  return `${basicHandle}${randomDigits}`
    .padEnd(MIN_USER_HANDLE_LENGTH, "0")
    .slice(0, MAX_USER_HANDLE_LENGTH);
};

export const sortArtistsByName = (
  results: ArtistSearchResult[],
  inputValue: string,
  maxResults: number,
) => {
  const inputLower = inputValue.toLowerCase();

  const compareArtistsWithInput = (
    a: ArtistSearchResult,
    b: ArtistSearchResult,
  ): number => {
    const aNameLower = a.name.toLowerCase();
    const bNameLower = b.name.toLowerCase();

    const aExact = aNameLower === inputLower;
    const bExact = bNameLower === inputLower;
    if (aExact !== bExact) return aExact ? -1 : 1;

    const aStartsWith = aNameLower.startsWith(inputLower);
    const bStartsWith = bNameLower.startsWith(inputLower);
    if (aStartsWith !== bStartsWith) return aStartsWith ? -1 : 1;

    const aContains = aNameLower.includes(inputLower);
    const bContains = bNameLower.includes(inputLower);
    if (aContains !== bContains) return aContains ? -1 : 1;

    return aNameLower.localeCompare(bNameLower);
  };

  return results.sort(compareArtistsWithInput).slice(0, maxResults);
};

export const generateRandomEthereumAddress = () => {
  return `0x${Array.from(crypto.getRandomValues(new Uint8Array(20)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")}`;
};
