// Constants
import { USER_TRACKING_PROPERTY_TYPES } from "@/constants/users";

// Types
import type { User } from "@/types/jwt";

interface SetPeopleProperties {
  [key: string]: unknown;
}

/**
 * Obtains the user property type for tracking in mixpanel from a user object
 * @param user - The user object
 * @returns The user property type for tracking in mixpanel or undefined if the user is null
 */
export const getUserPropertyType = (
  user: User | null,
): SetPeopleProperties | undefined => {
  if (!user) return undefined;

  const isArtist = (user: User): boolean => user.isArtist && user.is_c2_artist;
  const isLabel = (user: User): boolean => user.is_label;

  const baseProperties = { Admin: user.isAdmin };

  if (isArtist(user)) {
    return {
      ...baseProperties,
      $type: USER_TRACKING_PROPERTY_TYPES.ARTIST,
    } satisfies SetPeopleProperties;
  }

  if (isLabel(user)) {
    return {
      ...baseProperties,
      $type: USER_TRACKING_PROPERTY_TYPES.LABEL,
    } satisfies SetPeopleProperties;
  }

  return {
    ...baseProperties,
    $type: USER_TRACKING_PROPERTY_TYPES.LISTENER,
  } satisfies SetPeopleProperties;
};
