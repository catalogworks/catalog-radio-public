import { uploadRelease } from "@/utils/upload/uploadRelease";
import type {
  ArtworkUploadData,
  AudioUploadData,
  UploadStore,
} from "@/types/upload";
import type { JobType } from "@/types/jobs";
import { fetchTags } from "@/utils/tags";
import { describe, it, expect } from "bun:test";
import {
  ALBUM_ARTIST_50_50_FORM,
  EDIT_ALBUM_ARTIST_COMPOSITE_FORM,
  ALBUM_4_COMPOSITE_TEST,
  MockedSplitsStore,
  SINGLE_RELEASE_FORM,
  SINGLE_RELEASE_FORM_100_ALLOCATION,
} from "./mocks.test";
import { zeroAddress } from "viem";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { AllocatedRelease } from "@/types/collaborators";
import { constructInitialUploadFormValues } from "@/utils/upload";

class MockUploadStore implements UploadStore {
  form: FormData | undefined;

  async fetchJobData<T extends AudioUploadData | ArtworkUploadData>(
    _jobId: string,
    type: JobType,
    _jwt: string,
  ): Promise<T> {
    if (type === "UploadAudio") {
      return {
        id: "track_id",
        arweaveTxIdLosslessAudio: "yo",
        arweaveTxIdCompressedAudio: "yo",
        mimeType: "yo",
        duration: 5,
      } as T;
    }
    return {
      artworkTxId: "yo",
      artworkMimeType: "y",
    } as T;
  }

  async uploadToRestAPI(
    form: FormData,
    _releaseId: string | undefined,
    _jwt: string,
  ) {
    this.form = form;
    return "job";
  }

  now() {
    return new Date(2025, 1, 2);
  }
}

describe("uploadRelease", async () => {
  it("should generate correct FormData from a given form", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    await uploadRelease(
      {
        ...ALBUM_ARTIST_50_50_FORM,

        tracks: ALBUM_ARTIST_50_50_FORM.tracks.map((t) => ({ ...t })),
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );
    expect(formEntries).toEqual({
      chainId: "84532",
      title: "test wut",
      description: "",
      type: "EP",
      price: "1",
      releaseDate: "2025-02-01T23:45:00.000Z",
      tags: '["test"]',
      tracks:
        '[{"arweaveTxIdLosslessAudio":"yo","arweaveTxIdCompressedAudio":"yo","duration":5,"mimeType":"yo","title":"zen-plus-20250123T223737Z","tags":[],"price":1,"payoutAddress":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","buyToPlay":false,"collaborators":[{"collaboratorId":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","collaboratorType":"Artist","name":"A.L.E.Z","handle":"alez","pictureUri":"ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4"},{"collaboratorId":"0x38778679Bd894963AA2477060C52d2c3F93aE6b9","collaboratorType":"Artist","email":"","name":"computerdatacbwallettest","handle":"computerdatacbwallettest","pictureUri":""}],"order":1},{"arweaveTxIdLosslessAudio":"yo","arweaveTxIdCompressedAudio":"yo","duration":5,"mimeType":"yo","title":"zen-plus-20250123T184151Z","tags":[],"price":1,"payoutAddress":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","buyToPlay":false,"collaborators":[{"collaboratorId":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","collaboratorType":"Artist","name":"A.L.E.Z","handle":"alez","pictureUri":"ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4"},{"collaboratorId":"0x38778679Bd894963AA2477060C52d2c3F93aE6b9","collaboratorType":"Artist","email":"","name":"computerdatacbwallettest","handle":"computerdatacbwallettest","pictureUri":""}],"order":2}]',
      artworkTxId: "yo",
      artworkMimeType: "y",
      releaseVisibility: "Public",
      collaborators:
        '[{"collaboratorId":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","collaboratorType":"Other","name":"A.L.E.Z","handle":"alez","pictureUri":"ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4"},{"collaboratorId":"0x38778679Bd894963AA2477060C52d2c3F93aE6b9","collaboratorType":"Artist","email":"","name":"computerdatacbwallettest","handle":"computerdatacbwallettest","pictureUri":""}]',
      releasePayoutAddress: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
    });
  });

  it("should generate correct FormData when editing", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    await uploadRelease(
      {
        ...EDIT_ALBUM_ARTIST_COMPOSITE_FORM,
        tracks: EDIT_ALBUM_ARTIST_COMPOSITE_FORM.tracks.map((t) => ({ ...t })),
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );

    expect(formEntries).toEqual({
      chainId: "84532",
      title: "test different artists per track",
      description: "",
      type: "EP",
      price: "1",
      tags: '["test"]',
      tracks: JSON.stringify([
        {
          arweaveTxIdLosslessAudio:
            "ar://cqhmgjS8RdVMIwSis8pOKno9BKJH6EJNDDrwrfJd6oc",
          arweaveTxIdCompressedAudio:
            "ar://cO8Pwsc56qUZNeJ37jIBILjXmR9CSPNp3DKjZomU08g",
          mimeType: "audio/x-wav",
          duration: 0.026,
          id: "b6c895f3-c4e0-4e84-8a18-ddce36d8512d",
          title: "A",
          tags: [],
          price: 1,
          payoutAddress: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          releaseDate: "2024-02-11T20:07:51.806Z",
          publishDate: mockUploadStore.now(),
          buyToPlay: false,
          collaborators: [
            {
              collaboratorId: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              collaboratorType: "Artist",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
            },
            {
              collaboratorId: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
              collaboratorType: "Artist",
              name: "ax9100",
              handle: "ax9100",
              pictureUri: "",
            },
            {
              collaboratorId: "0xeb54d707252ee9e26e6a4073680bf71154ce7ab5",
              collaboratorType: "Other",
              name: "jeremy",
              handle: "jzs",
              pictureUri:
                "ipfs://QmceA2HUmmKVwPzK6jCujZesRsdaAueispvz5RV6KezW4y",
            },
          ],
          order: 1,
        },
        {
          arweaveTxIdLosslessAudio:
            "ar://yQZ8Q9eukj80EltY9D6VSLA0z29DKWoO9lgD2vS_bhA",
          arweaveTxIdCompressedAudio:
            "ar://N7hkrOoThtf237rKwWAL3kZX4Qz0zh7_ifwc6bCGecA",
          mimeType: "audio/x-wav",
          duration: 0.026,
          id: "98d45c77-c1ff-4264-8ad1-c0aa19bfe569",
          title: "B",
          tags: [],
          price: 1,
          payoutAddress: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          releaseDate: "2024-02-11T20:07:51.806Z",
          publishDate: mockUploadStore.now(),
          buyToPlay: false,
          collaborators: [
            {
              collaboratorId: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              collaboratorType: "Artist",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
            },
            {
              collaboratorId: "0xb0f832e42427233f49d268329754a1c926cb15fc",
              collaboratorType: "Artist",
              name: "a9100x",
              handle: "a9100x",
              pictureUri:
                "ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq",
            },
            {
              collaboratorId: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
              collaboratorType: "Other",
              name: "ax9100",
              handle: "ax9100",
              pictureUri: "",
            },
          ],
          order: 2,
        },
      ]),
      artworkTxId: "ar://9j2vLRBnWwn4ZAEWfKM7HcPpnW93Y6fC3mqZjGeydEir",
      artworkMimeType: "image/jpeg",
      releaseVisibility: "Public",
      collaborators:
        '[{"collaboratorId":"0x45fc43177eb8d9105d28d13ce95133845a7d163f","collaboratorType":"Other","name":"A.L.E.Z","handle":"alez","pictureUri":"ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4"},{"collaboratorId":"0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5","collaboratorType":"Other","name":"ax9100","handle":"ax9100","pictureUri":""},{"collaboratorId":"0xeb54d707252ee9e26e6a4073680bf71154ce7ab5","collaboratorType":"Other","name":"jeremy","handle":"jzs","pictureUri":"ipfs://QmceA2HUmmKVwPzK6jCujZesRsdaAueispvz5RV6KezW4y"},{"collaboratorId":"0xb0f832e42427233f49d268329754a1c926cb15fc","collaboratorType":"Other","name":"a9100x","handle":"a9100x","pictureUri":"ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq"}]',
      releaseId: "RELEASE_ID",
      releasePayoutAddress: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      releaseDate: "2024-02-11T20:07:51.806Z",
      publishDate: mockUploadStore.now().toISOString(),
    });
  });

  it("should use existing publish date", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    const existingPublishDate = new Date(2025, 4, 1);
    await uploadRelease(
      {
        ...EDIT_ALBUM_ARTIST_COMPOSITE_FORM,
        tracks: EDIT_ALBUM_ARTIST_COMPOSITE_FORM.tracks.map((t) => ({ ...t })),
        publishDate: existingPublishDate,
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );

    expect(formEntries.publishDate).toEqual(existingPublishDate.toISOString());
  });

  it("should use release date in future", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    const releaseDateInFuture = new Date(2045, 4, 1);
    await uploadRelease(
      {
        ...EDIT_ALBUM_ARTIST_COMPOSITE_FORM,
        tracks: EDIT_ALBUM_ARTIST_COMPOSITE_FORM.tracks.map((t) => ({ ...t })),
        releaseDate: releaseDateInFuture,
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );

    expect(formEntries.publishDate).toEqual(releaseDateInFuture.toISOString());
  });

  it("should reject non-existing tags", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    const result = await uploadRelease(
      {
        ...EDIT_ALBUM_ARTIST_COMPOSITE_FORM,
        tracks: EDIT_ALBUM_ARTIST_COMPOSITE_FORM.tracks.map((t) => ({ ...t })),
        releaseTags: ["RANDOM TAG THAT DOES NOT EXIST"],
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(result.error).toEqual([
      {
        code: "custom",
        message: "Invalid tag provided: RANDOM TAG THAT DOES NOT EXIST",
        path: ["releaseTags"],
      },
    ]);
  });

  it("should copy over release-wide data to track", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    await uploadRelease(
      {
        ...SINGLE_RELEASE_FORM,
        tracks: SINGLE_RELEASE_FORM.tracks.map((t) => ({
          ...t,
          price: "", // will be copied over from release
        })),
        releaseTags: ["test"],
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    const form = Object.fromEntries(mockUploadStore.form?.entries() || []);
    const tracks = JSON.parse(form.tracks as string);
    expect(tracks[0].price).toBe(1);
  });

  it("should handle composite splits for 4 tracks where only 1 track is a split", async () => {
    fetchTags(true);

    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";
    const splitAddress1 = "0xAAAc43177eb8d9105d28d13ce95133845a7d163f";
    const splitAddress2 = "0xBBBc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      splitAddress1,
      splitAddress2,
    ]);

    await uploadRelease(
      {
        ...ALBUM_4_COMPOSITE_TEST,
        tracks: ALBUM_4_COMPOSITE_TEST.tracks.map((t) => ({
          ...t,
        })),
        releaseTags: ["test"],
      },
      false,
      controller,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    const form = Object.fromEntries(mockUploadStore.form?.entries() || []);
    expect(form.releasePayoutAddress).toBe(splitAddress1);
    expect(mockSplitsStore.splitsToStore.length).toBe(2);
    const tracks = JSON.parse(form.tracks as string);
    expect(tracks[0].payoutAddress).toBe(controller);
    expect(tracks[1].payoutAddress).toBe(controller);
    expect(tracks[2].payoutAddress).toBe(controller);
    expect(tracks[3].payoutAddress).toBe(splitAddress2);
  });
});

describe("constructInitialUploadFormValues", async () => {
  it("should correctly handle missing release_date / publish_date", () => {
    const release: AllocatedRelease = {
      id: "0d049473-aae0-42e5-ba54-c37d8b923c46",
      title: "singleton release publish date edit",
      price: 1,
      label: null,
      type: "Single",
      payout_address: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      release_date: null,
      publish_date: null,
      is_live: true,
      description: "",
      artwork_uri: "ar://3JmzxVzFAjrZ9Ks2HEvdMrhJmK81pYWqYLL2wJ8Y9seu",
      short_url: "singleton-release-publish-date-edit",
      contract_address: "0x46dad2f64fa0385fc141c15b7585c89b0fb11743",
      is_hidden_by_catalog: false,
      is_hidden_by_artist: false,
      album_id: null,
      album_mint_configurations: [],
      cr_album: [],
      release_album_ids: [],
      creator: {
        id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
        name: "A.L.E.Z",
        handle: "alez",
        is_label: false,
      },
      release_collaborators: [],
      release_genre: null,
      tags: [
        {
          tag: {
            id: "dc466d38-7590-49f8-bd99-32b7ed79a71f",
            name: "fantasia",
          },
        },
      ],
      tracks: [
        {
          id: "9438afda-d35e-469f-bfcb-6a049ad9371b",
          order: 1,
          track: {
            id: "9438afda-d35e-469f-bfcb-6a049ad9371b",
            title: "singleton release publish date edit",
            arweave_tx_id_artwork:
              "ar://3JmzxVzFAjrZ9Ks2HEvdMrhJmK81pYWqYLL2wJ8Y9seu",
            arweave_tx_id_compressed_audio:
              "ar://PwgXvSe-O185E9pKGbxdDu2sKl_KrT0Ik3hkUCWqKc8",
            arweave_tx_id_lossless_audio:
              "ar://5npT9_qcVHXdyzU-MNKFQnOpwUgmzoHvj4fFRbjS7Fk",
            arweave_tx_id_metadata:
              "ar://heYvQFnW1lqicPYhhJoQCKzRR13Y0b8Q8x9VulN59fE",
            duration: 4.049,
            release_date: "2025-02-12T18:51:10+00:00",
            publish_date: null,
            short_url: "singleton-release-publish-date-edit",
            mime_type: "audio/x-wav",
            price: 1,
            payout_address: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
            contract_address: null,
            nft_id: null,
            chain_id: 84532,
            artist: {
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              picture_uri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              playback_limit: 99,
              is_label: false,
              cr_contracts: [
                {
                  contract_address:
                    "0xb4aa439b0b2cb6e43d1ed694d43c879ca8a74dd5",
                },
                {
                  contract_address:
                    "0x46dad2f64fa0385fc141c15b7585c89b0fb11743",
                },
              ],
            },
            collaborators: [],
            tags: [],
            release: null,
            cr_token: [],
          },
          trackCollaborators: [],
        },
      ],
      releaseCollaborators: [],
    };

    const initialUploadForm = constructInitialUploadFormValues(release);
    expect(initialUploadForm.publishDate).toBe(undefined);
    expect(initialUploadForm.releaseDate).toBe(undefined);
    expect(initialUploadForm.tracks[0].publishDate).toBe(undefined);
  });

  it("should correctly handle existing release_date / publish_date", () => {
    const date = new Date("2025-02-12").toISOString();
    const release: AllocatedRelease = {
      id: "0d049473-aae0-42e5-ba54-c37d8b923c46",
      title: "singleton release publish date edit",
      price: 1,
      label: null,
      type: "Single",
      payout_address: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      release_date: date,
      publish_date: date,
      is_live: true,
      description: "",
      artwork_uri: "ar://3JmzxVzFAjrZ9Ks2HEvdMrhJmK81pYWqYLL2wJ8Y9seu",
      short_url: "singleton-release-publish-date-edit",
      contract_address: "0x46dad2f64fa0385fc141c15b7585c89b0fb11743",
      is_hidden_by_catalog: false,
      is_hidden_by_artist: false,
      album_id: null,
      album_mint_configurations: [],
      cr_album: [],
      release_album_ids: [],
      creator: {
        id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
        name: "A.L.E.Z",
        handle: "alez",
        is_label: false,
      },
      release_collaborators: [],
      release_genre: null,
      tags: [
        {
          tag: {
            id: "dc466d38-7590-49f8-bd99-32b7ed79a71f",
            name: "fantasia",
          },
        },
      ],
      tracks: [
        {
          id: "9438afda-d35e-469f-bfcb-6a049ad9371b",
          order: 1,
          track: {
            id: "9438afda-d35e-469f-bfcb-6a049ad9371b",
            title: "singleton release publish date edit",
            arweave_tx_id_artwork:
              "ar://3JmzxVzFAjrZ9Ks2HEvdMrhJmK81pYWqYLL2wJ8Y9seu",
            arweave_tx_id_compressed_audio:
              "ar://PwgXvSe-O185E9pKGbxdDu2sKl_KrT0Ik3hkUCWqKc8",
            arweave_tx_id_lossless_audio:
              "ar://5npT9_qcVHXdyzU-MNKFQnOpwUgmzoHvj4fFRbjS7Fk",
            arweave_tx_id_metadata:
              "ar://heYvQFnW1lqicPYhhJoQCKzRR13Y0b8Q8x9VulN59fE",
            duration: 4.049,
            release_date: date,
            publish_date: date,
            short_url: "singleton-release-publish-date-edit",
            mime_type: "audio/x-wav",
            price: 1,
            payout_address: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
            contract_address: null,
            nft_id: null,
            chain_id: 84532,
            artist: {
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              picture_uri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              playback_limit: 99,
              is_label: false,
              cr_contracts: [
                {
                  contract_address:
                    "0xb4aa439b0b2cb6e43d1ed694d43c879ca8a74dd5",
                },
                {
                  contract_address:
                    "0x46dad2f64fa0385fc141c15b7585c89b0fb11743",
                },
              ],
            },
            collaborators: [],
            tags: [],
            release: null,
            cr_token: [],
          },
          trackCollaborators: [],
        },
      ],
      releaseCollaborators: [],
    };

    const initialUploadForm = constructInitialUploadFormValues(release);
    expect(initialUploadForm.publishDate?.toISOString()).toBe(date);
    expect(initialUploadForm.tracks[0].publishDate?.toISOString()).toBe(date);
  });

  it("should correctly create releaseSplits (as 0 allocations) that have been removed", async () => {
    fetchTags(true);
    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    await uploadRelease(
      {
        ...SINGLE_RELEASE_FORM_100_ALLOCATION,
        releaseSplits: [
          {
            // 0% allocation is removed (we will test that it is added back in)
            type: Collaborator_Types_Enum.Artist,
            uuid: "1935630a-e1f0-47f9-9b61-68a5e8cc0e95",
            id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
            name: "A.L.E.Z",
            handle: "alez",
            pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
            percentage: "100",
            isEmailTaken: false,
            isNewArtist: false,
          },
        ],
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );

    expect(JSON.parse(formEntries.collaborators as string)).toEqual([
      {
        collaboratorId: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
        collaboratorType: "Other",
        name: "A.L.E.Z",
        handle: "alez",
        pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
      },
      {
        collaboratorId: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
        collaboratorType: "Artist",
        name: "jzs rainbow",
        handle: "jzs-rainbow",
        pictureUri: "",
      },
    ]);

    // no splits to store
    expect(mockSplitsStore.splitsToStore).toEqual([]);
  });

  it("should correctly create trackSplits(as 0 allocations) that have been removed", async () => {
    fetchTags(true);
    const controller = "0x45fc43177eb8d9105d28d13ce95133845a7d163f";

    const mockUploadStore = new MockUploadStore();
    const mockSplitsStore = new MockedSplitsStore([controller], {}, [
      controller,
    ]);

    await uploadRelease(
      {
        ...ALBUM_ARTIST_50_50_FORM,
        tracks: ALBUM_ARTIST_50_50_FORM.tracks.map((x) => ({
          ...x,
          trackSplits: [
            {
              type: Collaborator_Types_Enum.Artist,
              uuid: "0f036f81-ebb3-4496-b569-42a83eda3714",
              id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
              name: "A.L.E.Z",
              handle: "alez",
              pictureUri:
                "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
              percentage: "100",
              isEmailTaken: false,
              isNewArtist: false,
            },
          ],
        })),
      },
      false,
      zeroAddress,
      null,
      "jwt",
      false,
      undefined,
      mockUploadStore,
      mockSplitsStore,
    );

    expect(mockUploadStore.form).toBeDefined(true);
    const formEntries = Object.fromEntries(
      mockUploadStore.form?.entries() || [],
    );

    expect(
      JSON.parse(formEntries.tracks as string).map(
        (x: UploadFormValues["tracks"][0]) => x.collaborators,
      ),
    ).toEqual([
      [
        {
          collaboratorId: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          collaboratorType: "Artist",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
        },
        {
          collaboratorId: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          collaboratorType: "Artist",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
        },
      ],
      [
        {
          collaboratorId: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          collaboratorType: "Artist",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
        },
        {
          collaboratorId: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          collaboratorType: "Artist",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
        },
      ],
    ]);

    // no splits to store
    expect(mockSplitsStore.splitsToStore).toEqual([]);
  });
});
