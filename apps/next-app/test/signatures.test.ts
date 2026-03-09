// Utils
import { constructTrackDataToSign } from "@/utils/signatures/signTrack";
import { signCRCWithArtistWallet } from "@/utils/signatures/signCRC";
import { type Address, encodeAbiParameters } from "viem";
import { describe, it, expect } from "bun:test";
import { zeroAddress } from "viem";

// Constants
import {
  constructAlbumMintConfigurationIfNeeded,
  prepareTrackDataToSignForRelease,
} from "@/utils/signatures/collectSignatures";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";

// Types
import type {
  UploadReleaseJobData,
  UploadTrackJobData,
} from "../src/types/jobs";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { AllocatedRelease } from "@/types/collaborators";

const ARTIST_ID: Address = "0xa1fc12122eb8d9105e51e04dd3f133845a7d2222";

const TRACK_DATA: UploadTrackJobData = {
  title: "title",
  shortURL: "short",
  arweaveTxIdCompressedAudio: "audio",
  arweaveTxIdLosslessAudio: "audio",
  arweaveTxIdMetadata: "metadata",
  contentHash:
    "0xbe27badcdb2ac334180f41cd4746d30fc2d258b3a54dd260b0aa217857ce2817",
  duration: 4,
  price: 4,
  trackId: "trackId",
  tags: ["breaks"],
  payoutAddress: zeroAddress,
};

export const JOB_DATA: UploadReleaseJobData = {
  releaseId: "releaseId",
  price: 2,
  artworkMimeType: "jpeg",
  artworkTxId: "artwork",
  shortURL: "url",
  title: "track name",
  releaseData: "nothing",
  tags: ["electronic"],
  type: RELEASE_TYPE.ALBUM,
  tracks: [
    TRACK_DATA,
    {
      ...TRACK_DATA,
      title: "track 2",
      trackId: "trackId 2",
    },
  ],
  artist: ARTIST_ID,
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releasePayoutAddress: zeroAddress,
};

interface TrackPayoutData {
  price: number;
  payout_address: Address;
}

export const createPreviousReleaseData = (
  trackPayoutData1: TrackPayoutData,
  trackPayoutData2: TrackPayoutData,
): AllocatedRelease => {
  return {
    id: "release",
    is_hidden_by_artist: false,
    is_hidden_by_catalog: false,
    release_date: "",
    artwork_uri: "",
    cr_album: [],
    release_album_ids: [],
    title: "",
    payout_address: JOB_DATA.releasePayoutAddress,
    tags: [],
    short_url: "",
    price: JOB_DATA.price,
    album_mint_configurations: [],
    type: "album",
    creator: {
      id: ARTIST_ID,
      name: "",
      handle: "",
      is_label: false,
    },
    releaseCollaborators: [],
    release_collaborators: [],
    tracks: [
      {
        id: JOB_DATA.tracks[0].trackId,
        trackCollaborators: [],
        order: 1,
        track: {
          id: JOB_DATA.tracks[0].trackId,
          duration: 1,
          collaborators: [],
          tags: [],
          cr_token: [],
          payout_address: trackPayoutData1.payout_address,
          price: trackPayoutData1.price,
          contract_address: "",
          title: JOB_DATA.tracks[0].title,
          arweave_tx_id_artwork: "",
          arweave_tx_id_compressed_audio: "",
          arweave_tx_id_lossless_audio: "",
          arweave_tx_id_metadata: "",
          mime_type: "",
          short_url: "",
          artist: {
            id: ARTIST_ID,
            name: "",
            handle: "",
            cr_contracts: [],
            is_label: false,
          },
        },
      },
      {
        trackCollaborators: [],
        id: JOB_DATA.tracks[1].trackId,
        order: 2,
        track: {
          id: JOB_DATA.tracks[1].trackId,
          duration: 1,
          collaborators: [],
          tags: [],
          cr_token: [],
          payout_address: trackPayoutData2.payout_address,
          price: trackPayoutData2.price,
          contract_address: "",
          title: JOB_DATA.tracks[0].title,
          arweave_tx_id_artwork: "",
          arweave_tx_id_compressed_audio: "",
          arweave_tx_id_lossless_audio: "",
          arweave_tx_id_metadata: "",
          mime_type: "",
          short_url: "",
          artist: {
            id: ARTIST_ID,
            name: "",
            handle: "",
            cr_contracts: [],
            is_label: false,
          },
        },
      },
    ],
  };
};

describe("signCRCWithArtistWallet", async () => {
  it("should sign CRC with artist wallet", async () => {
    type MockWalletClient = {};
    const wallet: MockWalletClient = {};
    const inputNonce = 1;
    const artistName = "Test Artst";
    const inputChainId = 1;
    const expectedSignature = "0xsignature";
    const { creator_id, signature, signed_token_data, nonce, chain_id } =
      await signCRCWithArtistWallet<MockWalletClient>(
        wallet,
        artistName,
        ARTIST_ID,
        inputNonce,
        async () => expectedSignature,
        true,
        inputChainId,
        async () => zeroAddress,
      );

    expect(chain_id).toBe(inputChainId);
    expect(ARTIST_ID).toBe(creator_id);
    expect(signature).toBe(expectedSignature);
    expect(nonce).toBe(inputNonce);

    const encoded = encodeAbiParameters(
      [
        {
          type: "tuple",
          components: [
            { name: "artist", type: "address" },
            { name: "operator", type: "address" },
            { name: "contractURI", type: "string" },
            { name: "name", type: "string" },
            { name: "nonce", type: "uint256" },
          ],
        },
      ],
      [
        // @ts-ignore
        [
          ARTIST_ID,
          ARTIST_ID,
          process.env.CRC_CONTRACT_URI, // contractURI
          artistName,
          inputNonce,
        ],
      ],
    );

    expect(encoded).toBe(signed_token_data);
  });
});

describe("constructSignedTokenDataForTrack", async () => {
  it("should sign track", () => {
    const { signed_token_data, signTypedDataParams } = constructTrackDataToSign(
      TRACK_DATA,
      ARTIST_ID,
      zeroAddress,
      1,
      true,
      zeroAddress,
    );

    expect(signTypedDataParams.message).toEqual({
      artist: ARTIST_ID,
      artistPayoutAddress: zeroAddress,
      tokenPrice: "4000000",
      contentHash:
        "0xbe27badcdb2ac334180f41cd4746d30fc2d258b3a54dd260b0aa217857ce2817",
      uri: "metadata",
      nonce: "1",
    });

    const expectedEncodedData = encodeAbiParameters(
      [
        {
          type: "tuple",
          components: [
            { name: "artist", type: "address" },
            { name: "artistPayoutAddress", type: "address" },
            { name: "contentHash", type: "bytes32" },
            { name: "uri", type: "string" },
            { name: "tokenPrice", type: "uint256" },
            { name: "nonce", type: "uint256" },
          ],
        },
      ],
      [
        // @ts-ignore
        [
          ARTIST_ID as `0x${string}`,
          zeroAddress as `0x${string}`,
          "0xbe27badcdb2ac334180f41cd4746d30fc2d258b3a54dd260b0aa217857ce2817" as `0x${string}`,
          "metadata",
          "4000000",
          "1",
        ],
      ],
    );

    expect(expectedEncodedData).toBe(signed_token_data);
  });
});

describe("constructTrackDataToSignForRelease", async () => {
  it("should construct track data for a release for signatures when not editing", () => {
    const isEditing = false;
    const nextArtistNonce = 2;

    const { trackDataToSign, nonceUpdates } = prepareTrackDataToSignForRelease({
      isEmbedded: true,
      crContractAddress: zeroAddress,
      nextArtistNonce,
      isEditing,
      jobData: JOB_DATA,
      address: ARTIST_ID,
    });

    expect(trackDataToSign.length).toBe(2);
    expect(nonceUpdates.length).toBe(2);

    expect(nonceUpdates).toEqual([
      {
        release_id: JOB_DATA.releaseId,
        track_id: JOB_DATA.tracks[0].trackId,
        order: 1,
        nonce: nextArtistNonce,
      },
      {
        release_id: JOB_DATA.releaseId,
        track_id: JOB_DATA.tracks[1].trackId,
        order: 2,
        nonce: nextArtistNonce + 1,
      },
    ]);
  });

  it("should take signature when price changes (and skip other)", () => {
    const isEditing = true;
    const nextArtistNonce = 2;

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    const { trackDataToSign, nonceUpdates } = prepareTrackDataToSignForRelease({
      isEmbedded: true,
      crContractAddress: zeroAddress,
      nextArtistNonce,
      isEditing,
      jobData: JOB_DATA,
      address: ARTIST_ID,
      previousReleaseData,
    });

    expect(trackDataToSign.length).toBe(1);
    expect(nonceUpdates.length).toBe(1);

    expect(nonceUpdates).toEqual([
      {
        release_id: JOB_DATA.releaseId,
        track_id: JOB_DATA.tracks[1].trackId,
        order: 2,
        nonce: nextArtistNonce + 1,
      },
    ]);
  });

  it("should take signature when payout changes (and skip other)", () => {
    const isEditing = true;
    const nextArtistNonce = 2;

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress.replaceAll(
          "00",
          "11",
        ) as Address, // payout changed
      },
      {
        price: JOB_DATA.tracks[1].price,
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    const { trackDataToSign, nonceUpdates } = prepareTrackDataToSignForRelease({
      isEmbedded: true,
      crContractAddress: zeroAddress,
      nextArtistNonce,
      isEditing,
      jobData: JOB_DATA,
      address: ARTIST_ID,
      previousReleaseData,
    });

    expect(trackDataToSign.length).toBe(1);
    expect(nonceUpdates.length).toBe(1);

    expect(nonceUpdates).toEqual([
      {
        release_id: JOB_DATA.releaseId,
        track_id: JOB_DATA.tracks[0].trackId,
        order: 1,
        nonce: nextArtistNonce,
      },
    ]);
  });

  it("should skip all track signatures when nothing changed", () => {
    const isEditing = true;
    const nextArtistNonce = 2;

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price,
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    const { trackDataToSign, nonceUpdates } = prepareTrackDataToSignForRelease({
      isEmbedded: true,
      crContractAddress: zeroAddress,
      nextArtistNonce,
      isEditing,
      jobData: JOB_DATA,
      address: ARTIST_ID,
      previousReleaseData,
    });

    expect(trackDataToSign.length).toBe(0);
    expect(nonceUpdates.length).toBe(0);
  });
});

describe("constructAlbumMintConfigurationIfNeeded", async () => {
  const EDIT_FORM_VALUES: UploadFormValues = {
    releaseTitle: "test 2",
    releaseArtwork:
      "0x45fc43177eb8d9105d28d13ce95133845a7d163f-f1b93da9-b386-4e1a-963b-7c44192fad4a-872556e6",
    releaseType: RELEASE_TYPE.EP,
    releasePrice: "1",
    releaseDescription: "",
    releaseLabel: "",
    releaseGenre: "",
    releaseTags: ["fado"],
    releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
    releaseCollaborators: [],
    releaseSplitAddress: "",
    tracks: [
      {
        uuid: "9dbe984e-ee74-43bc-93f1-ae04dc3fecae",
        title: "",
        trackId: JOB_DATA.tracks[0].trackId,
        trackArtists: [],
        order: 1,
        price: "1",
        collaborators: [],
        trackSplits: [
          {
            type: Collaborator_Types_Enum["Artist"],
            uuid: "3420ed2a-6fe7-4b4a-8b86-09767b6b02cc",
            id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
            name: "A.L.E.Z",
            handle: "alez",
            pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
            percentage: "0",
            isEmailTaken: false,
            isNewArtist: false,
          },
        ],
        jobId:
          "0x45fc43177eb8d9105d28d13ce95133845a7d163f-9dbe984e-ee74-43bc-93f1-ae04dc3fecae-ba108321",
      },
      {
        uuid: "a6d35576-26b7-4157-8fa9-1e26cda2f2f9",
        title: "",
        trackId: JOB_DATA.tracks[0].trackId,
        trackArtists: [],
        order: 2,
        price: "1",
        collaborators: [],
        trackSplits: [
          {
            type: Collaborator_Types_Enum["Artist"],
            uuid: "0ba12b6b-ce34-4139-9780-8ed6c662042a",
            id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
            name: "A.L.E.Z",
            handle: "alez",
            pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
            percentage: "0",
            isEmailTaken: false,
            isNewArtist: false,
          },
        ],
        jobId:
          "0x45fc43177eb8d9105d28d13ce95133845a7d163f-a6d35576-26b7-4157-8fa9-1e26cda2f2f9-1142fb90",
      },
    ],
    releaseArtists: [],
    releaseSplits: [],
  };

  it("it should create the album mint configuration on first publish", () => {
    const trackTokenIds = {
      [JOB_DATA.tracks[0].trackId]: "1",
      [JOB_DATA.tracks[1].trackId]: "2",
    };

    const albumMintConfigurations = constructAlbumMintConfigurationIfNeeded({
      jobData: JOB_DATA,
      address: ARTIST_ID,
      formValues: EDIT_FORM_VALUES,
      trackTokenIds,
      isEmbedded: true,
      nextArtistNonce: 1,
      releasePayoutAddress: JOB_DATA.releasePayoutAddress,
      crContractAddress: zeroAddress,
      nextTokenId: 1,
    });

    expect(albumMintConfigurations.length).toBe(1);

    // we only really care that the transaction_id is null/undefined and the release_id matches b/c
    // we don't actually use the literal signature -- but instead use the existence of a row w/
    // no transaction_id as a SOT for on-chain actions to be made.
    expect(albumMintConfigurations[0].transaction_id).toBe(undefined);
    expect(albumMintConfigurations[0].release_id).toBe(JOB_DATA.releaseId);
  });

  it("it should skip album mint configuration if no on-chain updates are necessary", () => {
    const trackTokenIds = {
      [JOB_DATA.tracks[0].trackId]: "1",
      [JOB_DATA.tracks[1].trackId]: "2",
    };

    const albumMintConfigurations = constructAlbumMintConfigurationIfNeeded({
      jobData: JOB_DATA,
      address: ARTIST_ID,
      formValues: EDIT_FORM_VALUES,
      trackTokenIds,
      isEmbedded: true,
      nextArtistNonce: 1,
      releasePayoutAddress: JOB_DATA.releasePayoutAddress,
      crContractAddress: zeroAddress,
      nextTokenId: 1,

      // payout information has not changed
      previousReleaseData: createPreviousReleaseData(
        {
          price: JOB_DATA.tracks[0].price,
          payout_address: JOB_DATA.tracks[0].payoutAddress,
        },
        {
          price: JOB_DATA.tracks[1].price,
          payout_address: JOB_DATA.tracks[1].payoutAddress,
        },
      ),
    });

    expect(albumMintConfigurations.length).toBe(0);
  });

  it("it should not skip album mint configuration if new track is present", () => {
    const trackTokenIds = {
      [JOB_DATA.tracks[0].trackId]: "1",
      [JOB_DATA.tracks[1].trackId]: "2",
    };

    const albumMintConfigurations = constructAlbumMintConfigurationIfNeeded({
      jobData: JOB_DATA,
      address: ARTIST_ID,
      formValues: {
        ...EDIT_FORM_VALUES,
        tracks: [
          EDIT_FORM_VALUES.tracks[0],
          {
            ...EDIT_FORM_VALUES.tracks[1],
            trackId: undefined, // no track id means its a new track
          },
        ],
      },
      trackTokenIds,
      isEmbedded: true,
      nextArtistNonce: 1,
      releasePayoutAddress: JOB_DATA.releasePayoutAddress,
      crContractAddress: zeroAddress,
      nextTokenId: 1,

      // payout information has not changed
      previousReleaseData: createPreviousReleaseData(
        {
          price: JOB_DATA.tracks[0].price,
          payout_address: JOB_DATA.tracks[0].payoutAddress,
        },
        {
          price: JOB_DATA.tracks[1].price,
          payout_address: JOB_DATA.tracks[1].payoutAddress,
        },
      ),
    });

    expect(albumMintConfigurations.length).toBe(1);
  });

  it("it should not skip album mint configuration if track is removed", () => {
    const trackTokenIds = {
      [JOB_DATA.tracks[0].trackId]: "1",
      [JOB_DATA.tracks[1].trackId]: "2",
    };

    const albumMintConfigurations = constructAlbumMintConfigurationIfNeeded({
      jobData: JOB_DATA,
      address: ARTIST_ID,
      formValues: {
        ...EDIT_FORM_VALUES,
        tracks: [
          EDIT_FORM_VALUES.tracks[0],
          // we deleted the second track
        ],
      },
      trackTokenIds,
      isEmbedded: true,
      nextArtistNonce: 1,
      releasePayoutAddress: JOB_DATA.releasePayoutAddress,
      crContractAddress: zeroAddress,
      nextTokenId: 1,

      // payout information has not changed
      previousReleaseData: createPreviousReleaseData(
        {
          price: JOB_DATA.tracks[0].price,
          payout_address: JOB_DATA.tracks[0].payoutAddress,
        },
        {
          price: JOB_DATA.tracks[1].price,
          payout_address: JOB_DATA.tracks[1].payoutAddress,
        },
      ),
    });

    expect(albumMintConfigurations.length).toBe(1);
  });
});
