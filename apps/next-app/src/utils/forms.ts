// Constants
import {
  PERCENTAGE_PATTERN,
  PRICE_PATTERN,
  type UploadFormValues,
} from "@/constants/forms/upload/upload";
import { RELEASE_VISIBILITY } from "@/constants/release";
const { PRIVATE, PUBLIC } = RELEASE_VISIBILITY;

// Utils
import { constructShortUrl } from "./strings";
import { generateUUID } from "./id";

// Actions
import {
  fetchArtworkJobData,
  fetchTracksData,
} from "@/utils/upload/uploadRelease";

// Types
import {
  Collaborator_Types_Enum,
  type Collaborators,
  type Users,
} from "@/gql/types/__generated__/hasura/graphql";
import type {
  AllocatedDraftRelease,
  AllocatedRelease,
} from "@/types/collaborators";
import type { Address } from "viem";

export const isValidPercentageInput = (input: string) =>
  PERCENTAGE_PATTERN.test(input);

export const sanitizePriceInput = (value: string) => {
  const LEADING_DECIMAL = /^[.,](\d*)$/;

  if (value === "") return "";

  // Check if the input is just starting with a decimal point or comma
  const decimalMatch = value.match(LEADING_DECIMAL);
  if (decimalMatch) {
    if (decimalMatch[1] && Number(`0.${decimalMatch[1]}`) >= 0.5) {
      return `0.${decimalMatch[1]}`;
    }
    return null;
  }

  if (PRICE_PATTERN.test(value)) {
    const numericValue = Number.parseFloat(value);

    if (numericValue === 0 || (numericValue >= 0.5 && numericValue <= 999.99)) {
      return value;
    }
  }

  return null;
};

export const sanitizeBpmInput = (inputValue: string) => {
  let value = inputValue;

  // Remove leading zeros unless the value is exactly '0'
  if (value.startsWith("0") && value !== "0") value = value.replace(/^0+/, "");

  const match = value.match(/^300$|^[1-2]?[0-9]{0,2}$/);
  if (match) return match[0];

  // If the input exceeds three characters, restrict it to the first three
  if (value.length > 3) return value.slice(0, 3);

  // Handle cases where the user modifies the input in a way that makes it temporarily invalid
  if (value) {
    const previousValid = value.match(/^(300|[1-2]?[0-9]{0,2})/);
    return previousValid ? previousValid[0] : "";
  }

  return "";
};

// only allows 1-99 or "" to be returned
export const sanitizePlayLimitInput = (inputValue: string) => {
  if (!inputValue || inputValue.trim() === "") return ""; // allow "" or whitespace for unlimited plays
  const numericValue = inputValue.replace(/\D/g, ""); // scrub all non-numeric characters
  const number = Number(numericValue); // convert to number for validation
  return number >= 1 && number <= 99 ? numericValue : ""; // return "" if invalid, otherwise return numeric string
};

export const formatFormValues = async (
  formValues: UploadFormValues,
  artistName: string,
  artistHandle: string,
  isLabel: boolean,
  creatorId: Address,
) => {
  const jwt = localStorage.getItem("hasuraJwt") as string;
  const {
    releaseTitle,
    releasePrice: price,
    releaseLabel: label,
    releaseType: type,
    releaseGenre: genre,
    releaseDescription: description,
    releaseVisibility: visibility,
    releaseDate,
  } = formValues;

  const artworkTxId =
    formValues.arweaveTxIdArtwork ||
    (await fetchArtworkJobData(formValues.releaseArtwork, jwt)).artworkTxId;

  const tracksWithArweaveIds = await fetchTracksData(
    formValues,
    creatorId,
    jwt,
  );
  const tracksLength = tracksWithArweaveIds.length;
  const formattedTracks = tracksWithArweaveIds.map((track, index) => {
    const {
      tags,
      title: trackTitle,
      mimeType,
      buyToPlay,
      arweaveTxIdCompressedAudio,
      collaborators,
    } = track;

    const title = tracksLength === 1 ? releaseTitle : trackTitle;
    return {
      track: {
        ...track,
        title,
        tags: tags.map((tag) => ({ tag: { name: tag } })),
        mime_type: mimeType,
        arweave_tx_id_compressed_audio: arweaveTxIdCompressedAudio,
        id: generateUUID(),
        arweave_tx_id_artwork: artworkTxId,
        short_url: constructShortUrl(title),
        artist: { name: artistName, handle: artistHandle },
        is_playable: !buyToPlay,
        creator: {
          id: creatorId,
          name: artistName,
          handle: artistHandle,
          is_label: isLabel,
        },
        // Construct an object to partially match the Collaborators type
        collaborators: collaborators
          .filter(
            (collaborator) =>
              collaborator.collaboratorType === Collaborator_Types_Enum.Artist,
          )
          .map((collaborator) => ({
            id: generateUUID(),
            collaborator_id: collaborator.collaboratorId,
            collaborator_type: collaborator.collaboratorType,
            type: collaborator.collaboratorType,
            user: {
              id: collaborator.collaboratorId,
              name: collaborator.name,
              handle: collaborator.handle,
            } as Users,
          })) as unknown as Collaborators[],
      },
      order: index + 1,
    };
  });

  const formattedTags = formValues.releaseTags.map((tag) => ({
    tag: { name: tag },
  }));

  const artistsCollaboratorsWithoutCreator = [
    ...(formValues?.releaseSplits
      ?.map((split) => ({
        id: generateUUID(),
        collaborator_id: split.id as Address,
        collaborator_type: split.type,
        type: split.type,
        user: {
          id: split.id as Address,
          name: split.name,
          handle: split.handle,
        },
      }))
      .filter(
        (collaborator) =>
          collaborator.collaborator_id !== creatorId &&
          collaborator.collaborator_type === Collaborator_Types_Enum.Artist,
      ) ?? []),
  ];

  return {
    release: {
      title: releaseTitle,
      short_url: constructShortUrl(releaseTitle),
      price,
      label,
      type,
      description,
      release_date: releaseDate,
      release_genre: { name: genre },
      release_collaborators: artistsCollaboratorsWithoutCreator,
      tags: formattedTags,
      artwork_uri: artworkTxId,
      visibility,
      tracks: formattedTracks,
      creator: {
        name: artistName,
        handle: artistHandle,
        id: creatorId,
        is_label: isLabel,
      },
    },
  };
};

export const formatReleaseUploadForMixpanel = (values: UploadFormValues) => {
  return {
    id: values.releaseId,
    title: values.releaseTitle,
    type: values.releaseType,
    genre: { name: values.releaseGenre },
    tags: values.releaseTags.map((tag) => ({ name: tag })),
    label: values.releaseLabel,
    description: values.releaseDescription,
    release_date: values.releaseDate,
    visibility: values.releaseVisibility,
    price: values.releasePrice,
    collaborators: values.releaseCollaborators,
    tracks: values.tracks,
  };
};

export const didVisiblityChange = (
  previousRelease: AllocatedRelease | AllocatedDraftRelease | undefined,
  values: UploadFormValues,
) => {
  const previousVisibility = previousRelease?.is_hidden_by_artist
    ? PRIVATE
    : PUBLIC;

  // we consider scheduled releases to be public, for this calculation
  const quantizedVisibility =
    values.releaseVisibility === PRIVATE ? PRIVATE : PUBLIC;

  return !previousRelease || previousVisibility !== quantizedVisibility;
};
