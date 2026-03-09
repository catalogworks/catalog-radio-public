// Utils
import { describe, it, expect } from "bun:test";
import { constructAlbumMintConfiguration } from "@/utils/signatures/signRelease";
import { hasOnchainAlbumDataChanged } from "@/utils/signatures/collectSignatures";

// Constants
import { createPreviousReleaseData, JOB_DATA } from "./signatures.test";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { SignReleaseArguments } from "@/utils/signatures/signRelease";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { AllocatedRelease } from "@/types/collaborators";
import type { Address } from "viem";

const ARTIST_ID: Address = "0xa1fc12122eb8d9105e51e04dd3f133845a7d2222";
const CONTRACT_ID: Address = "0xb1fc12122eb8d9105e51e04dd3f133845a7d2222";

describe("constructAlbumMintConfiguration", async () => {
  it("should generate correct album mint configuration", async () => {
    const signArgs: SignReleaseArguments = {
      crContractAddress: CONTRACT_ID,
      artist: ARTIST_ID,
      release: JOB_DATA,
      nonce: 1,
      payoutAddress: ARTIST_ID,
      nextTokenId: 3,
      isEmbedded: false,
      trackTokenIds: {
        trackId: "2",
      },
    };

    const albumMintConfiguration = constructAlbumMintConfiguration(signArgs);

    expect(albumMintConfiguration.length).toBe(1);
    expect(albumMintConfiguration[0].release_id).toEqual("releaseId");
    expect(albumMintConfiguration[0].signature).toEqual("0xDeprecated");
    expect(albumMintConfiguration[0].nonce).toEqual(1);
    expect(albumMintConfiguration[0].max_token_id).toEqual(3);
    expect(albumMintConfiguration[0].signed_token_data).toEqual(
      "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000001e8480000000000000000000000000a1fc12122eb8d9105e51e04dd3f133845a7d222200000000000000000000000000000000000000000000000000000000000000800000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000003",
    );
    expect(albumMintConfiguration[0].signed_token_data_json.account).toEqual(
      ARTIST_ID,
    );
    expect(
      albumMintConfiguration[0].signed_token_data_json.primaryType,
    ).toEqual("CR1155AlbumConfig");
  });
});

describe("hasOnchainAlbumDataChanged", async () => {
  it("should correctly determine if on-chain album data has not changed", async () => {
    const job = JOB_DATA;
    const formValues: UploadFormValues = {
      releaseTitle: "test 4 split",
      releaseArtwork:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
      releaseType: RELEASE_TYPE.EP,
      releasePrice: "1",
      releaseDescription: "",
      releaseLabel: "",
      releaseGenre: "",
      releaseTags: ["test"],
      releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
      releaseCollaborators: [],
      releaseSplitAddress: "",
      tracks: [
        {
          uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
          trackId: "a",
          title: "A",
          trackArtists: [],
          order: 1,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "78d04551-2073-4596-a7b8-cfcbaf791de0",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-36a9696b-edb7-49c5-9218-53219bb22a9a-5c8b15ff",
        },
        {
          uuid: "8758e5be-f4dc-4440-8214-6be1c9a792af",
          trackId: "b",
          title: "B",
          trackArtists: [],
          order: 2,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "3da9e063-be68-4da2-b165-dae56e544048",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-8758e5be-f4dc-4440-8214-6be1c9a792af-66ba4fe5",
        },
      ],
      releaseArtists: [],
      releaseSplits: [],
    };

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed (should not be taken into account in album on-chain data)
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    previousReleaseData.payout_address = "0x1234";
    job.releasePayoutAddress = "0x1234";

    let changed = hasOnchainAlbumDataChanged(
      job,
      previousReleaseData,
      formValues,
    );

    expect(changed).toBe(false);
  });

  it("should correctly determine that on-chain album data has changed when there are new tracks", async () => {
    const job = JOB_DATA;
    const formValues: UploadFormValues = {
      releaseTitle: "test 4 split",
      releaseArtwork:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
      releaseType: RELEASE_TYPE.EP,
      releasePrice: "1",
      releaseDescription: "",
      releaseLabel: "",
      releaseGenre: "",
      releaseTags: ["test"],
      releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
      releaseCollaborators: [],
      releaseSplitAddress: "",
      tracks: [
        {
          uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
          // no track id (so this track is new)
          title: "A",
          trackArtists: [],
          order: 1,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "78d04551-2073-4596-a7b8-cfcbaf791de0",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-36a9696b-edb7-49c5-9218-53219bb22a9a-5c8b15ff",
        },
        {
          uuid: "8758e5be-f4dc-4440-8214-6be1c9a792af",
          trackId: "b",
          title: "B",
          trackArtists: [],
          order: 2,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "3da9e063-be68-4da2-b165-dae56e544048",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-8758e5be-f4dc-4440-8214-6be1c9a792af-66ba4fe5",
        },
      ],
      releaseArtists: [],
      releaseSplits: [],
    };

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed (should not be taken into account in album on-chain data)
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    previousReleaseData.payout_address = "0x1234";
    job.releasePayoutAddress = "0x1234";

    let changed = hasOnchainAlbumDataChanged(
      job,
      previousReleaseData,
      formValues,
    );

    expect(changed).toBe(true);
  });

  it("should correctly determine that on-chain album data has changed when there are new tracks", async () => {
    const job = JOB_DATA;
    const formValues: UploadFormValues = {
      releaseTitle: "test 4 split",
      releaseArtwork:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
      releaseType: RELEASE_TYPE.EP,
      releasePrice: "1",
      releaseDescription: "",
      releaseLabel: "",
      releaseGenre: "",
      releaseTags: ["test"],
      releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
      releaseCollaborators: [],
      releaseSplitAddress: "",
      tracks: [
        {
          uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
          // no track id (so this track is new)
          title: "A",
          trackArtists: [],
          order: 1,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "78d04551-2073-4596-a7b8-cfcbaf791de0",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-36a9696b-edb7-49c5-9218-53219bb22a9a-5c8b15ff",
        },
        {
          uuid: "8758e5be-f4dc-4440-8214-6be1c9a792af",
          trackId: "b",
          title: "B",
          trackArtists: [],
          order: 2,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "3da9e063-be68-4da2-b165-dae56e544048",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-8758e5be-f4dc-4440-8214-6be1c9a792af-66ba4fe5",
        },
      ],
      releaseArtists: [],
      releaseSplits: [],
    };

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed (should not be taken into account in album on-chain data)
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    previousReleaseData.payout_address = "0x1234";
    job.releasePayoutAddress = "0x1234";

    let changed = hasOnchainAlbumDataChanged(
      job,
      previousReleaseData,
      formValues,
    );

    expect(changed).toBe(true);
  });

  it("should correctly determine that on-chain album data has changed when the album price has changed ", async () => {
    const job = JOB_DATA;
    const formValues: UploadFormValues = {
      releaseTitle: "test 4 split",
      releaseArtwork:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
      releaseType: RELEASE_TYPE.EP,
      releasePrice: "1",
      releaseDescription: "",
      releaseLabel: "",
      releaseGenre: "",
      releaseTags: ["test"],
      releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
      releaseCollaborators: [],
      releaseSplitAddress: "",
      tracks: [
        {
          uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
          trackId: "A",
          title: "A",
          trackArtists: [],
          order: 1,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "78d04551-2073-4596-a7b8-cfcbaf791de0",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-36a9696b-edb7-49c5-9218-53219bb22a9a-5c8b15ff",
        },
        {
          uuid: "8758e5be-f4dc-4440-8214-6be1c9a792af",
          trackId: "b",
          title: "B",
          trackArtists: [],
          order: 2,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "3da9e063-be68-4da2-b165-dae56e544048",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-8758e5be-f4dc-4440-8214-6be1c9a792af-66ba4fe5",
        },
      ],
      releaseArtists: [],
      releaseSplits: [],
    };

    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed (should not be taken into account in album on-chain data)
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    previousReleaseData.payout_address = "0x1234";
    job.releasePayoutAddress = "0x1234";
    previousReleaseData.price = 1;
    job.price = 100; // price has changed

    let changed = hasOnchainAlbumDataChanged(
      job,
      previousReleaseData,
      formValues,
    );

    expect(changed).toBe(true);
  });

  it("should correctly determine that on-chain album data has changed when track count has changed", async () => {
    const job = JOB_DATA;
    const formValues: UploadFormValues = {
      releaseTitle: "test 4 split",
      releaseArtwork:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
      releaseType: RELEASE_TYPE.EP,
      releasePrice: "1",
      releaseDescription: "",
      releaseLabel: "",
      releaseGenre: "",
      releaseTags: ["test"],
      releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
      releaseCollaborators: [],
      releaseSplitAddress: "",
      tracks: [
        // 1 track
        {
          uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
          trackId: "A",
          title: "A",
          trackArtists: [],
          order: 1,
          price: "1",
          collaborators: [],
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "78d04551-2073-4596-a7b8-cfcbaf791de0",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "0",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
          jobId:
            "0x45fc43177eb8d9105d28d13ce95133845a7d163f-36a9696b-edb7-49c5-9218-53219bb22a9a-5c8b15ff",
        },
      ],
      releaseArtists: [],
      releaseSplits: [],
    };

    // 2 tracks
    const previousReleaseData: AllocatedRelease = createPreviousReleaseData(
      {
        price: JOB_DATA.tracks[0].price,
        payout_address: JOB_DATA.tracks[0].payoutAddress,
      },
      {
        price: JOB_DATA.tracks[1].price + 10, // price changed (should not be taken into account in album on-chain data)
        payout_address: JOB_DATA.tracks[1].payoutAddress,
      },
    );

    previousReleaseData.payout_address = "0x1234";
    job.releasePayoutAddress = "0x1234";

    let changed = hasOnchainAlbumDataChanged(
      job,
      previousReleaseData,
      formValues,
    );

    expect(changed).toBe(true);
  });
});
