import { type ExistingSplit, type SplitsStore } from "@/actions/splits";

import type { Address } from "viem";
import type { CreateSplitV2Config } from "@0xsplits/splits-sdk";
import {
  Collaborator_Types_Enum,
  type Splits_Creation_Insert_Input,
} from "@/gql/types/__generated__/hasura/graphql";
import type {
  ArtworkUploadData,
  AudioUploadData,
  UploadStore,
} from "@/types/upload";
import type { JobType } from "@/types/jobs";
import { UploadFormValues } from "@/constants/forms/upload/upload";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";

export class MockedSplitsStore implements SplitsStore {
  splitsToStore: Splits_Creation_Insert_Input[];
  splitsToDelete: Address[];
  existingSplits: Address[];
  splitsForRelease: Record<string, ExistingSplit>;
  deterministicAddresses: Address[];
  counter: number;
  constructor(
    existingSplits: Address[],
    splitsForRelease: Record<string, ExistingSplit>,
    deterministicAddresses: Address[],
  ) {
    this.splitsToStore = [];
    this.splitsToDelete = [];
    this.existingSplits = existingSplits;
    this.splitsForRelease = splitsForRelease;
    this.deterministicAddresses = deterministicAddresses;
    this.counter = 0;
  }

  async determineSplitAddress(
    _splitConfig: CreateSplitV2Config,
  ): Promise<Address> {
    const offset = this.counter++;
    return this.deterministicAddresses[
      offset % this.deterministicAddresses.length
    ];
  }

  async storeSplits(
    splits: Splits_Creation_Insert_Input[],
    splitsToDelete: Address[],
    _jwt: string,
  ) {
    this.splitsToStore.push(...splits);
    this.splitsToDelete.push(...splitsToDelete);
  }

  async getExistingSplits() {
    return this.existingSplits;
  }

  async getSplitsForRelease() {
    return this.splitsForRelease;
  }

  generateSalt(): `0x${string}` {
    return "0x777";
  }
}

export class MockUploadStore implements UploadStore {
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

export const ALBUM_ARTIST_50_50_FORM: UploadFormValues = {
  releaseTitle: "test wut",
  releaseArtwork:
    "0x45fc43177eb8d9105d28d13ce95133845a7d163f-e31e1cf6-5978-4e8f-9418-bc78f3cb1829-653d1608",
  releaseType: RELEASE_TYPE.EP,
  releasePrice: "1",
  releaseDescription: "",
  releaseLabel: "",
  releaseGenre: "",
  releaseTags: ["test"],
  releaseBuyToPlay: false,
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releaseCollaborators: [],
  releaseSplitAddress: "0x96AaFF0C4c4D911C9c8fc7E1c9392F682C6310c8",
  tracks: [
    {
      uuid: "b0243eac-73f9-4213-9e5e-d9e52efe60a6",
      title: "zen-plus-20250123T223737Z",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "9b31a707-4a20-475a-a430-cfa4fcc2ff11",
          id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
        },
      ],
      order: 1,
      price: "1",
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "0f036f81-ebb3-4496-b569-42a83eda3714",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          percentage: "50",
          isEmailTaken: false,
          isNewArtist: false,
        },
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "90c49cb3-d261-497b-aa0b-ad0c6907820c",
          id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
          percentage: "50",
          email: "",
          isEmailTaken: false,
          isNewArtist: false,
        },
      ],
      jobId:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-b0243eac-73f9-4213-9e5e-d9e52efe60a6-38e4a3a6",
    },
    {
      uuid: "00d066b0-07a5-45ab-a8d4-81a1e79f628d",
      title: "zen-plus-20250123T184151Z",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "9b31a707-4a20-475a-a430-cfa4fcc2ff11",
          id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
        },
      ],
      order: 2,
      price: "1",
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "ca9e1908-cfbf-4940-aa61-e6141a1de9c8",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          percentage: "50",
          isEmailTaken: false,
          isNewArtist: false,
        },
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "e4a4e5df-8e31-447e-b09e-5c3201bf32da",
          id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
          name: "computerdatacbwallettest",
          handle: "computerdatacbwallettest",
          pictureUri: "",
          percentage: "50",
          email: "",
          isEmailTaken: false,
          isNewArtist: false,
        },
      ],
      jobId:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-00d066b0-07a5-45ab-a8d4-81a1e79f628d-5f129973",
    },
  ],
  releaseArtists: [
    {
      uuid: "9b31a707-4a20-475a-a430-cfa4fcc2ff11",
      id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
      name: "computerdatacbwallettest",
      handle: "computerdatacbwallettest",
      pictureUri: "",
    },
  ],
  releaseSplits: [
    {
      uuid: "c9c0bfd0-ef71-4279-8014-8051d63d9f4f",
      id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      name: "A.L.E.Z",
      handle: "alez",
      percentage: "0",
      type: Collaborator_Types_Enum.Artist,
      pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
      isNewArtist: false,
      isEmailTaken: false,
    },
    {
      uuid: "ba26bd64-d84a-447e-a934-4309f1d6f2cb",
      id: "0x38778679Bd894963AA2477060C52d2c3F93aE6b9",
      name: "computerdatacbwallettest",
      handle: "computerdatacbwallettest",
      email: "",
      pictureUri: "",
      percentage: "0",
      type: Collaborator_Types_Enum.Artist,
      isNewArtist: false,
      isEmailTaken: false,
    },
  ],
};

const RELEASE_ID = "RELEASE_ID";

export const EDIT_ALBUM_ARTIST_COMPOSITE_FORM: UploadFormValues = {
  releaseTitle: "test different artists per track",
  releaseArtwork: "ar://9j2vLRBnWwn4ZAEWfKM7HcPpnW93Y6fC3mqZjGeydEir",
  releaseType: RELEASE_TYPE.EP,
  releasePrice: "1",
  releaseDescription: "",
  releaseLabel: "",
  releaseBuyToPlay: false,
  releaseTags: ["test"],
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releaseDate: new Date("2024-02-11T20:07:51.806Z"),
  releaseCollaborators: [],
  releaseSplitAddress: "0xA0ebc23eE5fCE0F2289Fe68D4a5560Ff023c1798",
  tracks: [
    {
      uuid: "b6c895f3-c4e0-4e84-8a18-ddce36d8512d",
      title: "A",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "42fedc4d-e2a1-473b-bd28-34221470c0e1",
          id: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
          name: "ax9100",
          handle: "ax9100",
        },
      ],
      order: 1,
      price: "1",
      trackTags: [],
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "cdd58e5b-79ba-47f6-bc24-42decb7132c7",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          percentage: "33.34",
        },
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "54da864c-ef36-43db-8185-20ae559a526d",
          id: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
          name: "ax9100",
          handle: "ax9100",
          pictureUri: "",
          percentage: "33.33",
        },
        {
          type: Collaborator_Types_Enum["Other"],
          uuid: "31cd56a0-52d5-4c42-9a57-c804315840b1",
          id: "0xeb54d707252ee9e26e6a4073680bf71154ce7ab5",
          name: "jeremy",
          handle: "jzs",
          pictureUri: "ipfs://QmceA2HUmmKVwPzK6jCujZesRsdaAueispvz5RV6KezW4y",
          percentage: "33.33",
        },
      ],
      splitAddress: "0x96AaFF0C4c4D911C9c8fc7E1c9392F682C6310c8",
      jobId: "",
      arweaveTxIdLosslessAudio:
        "ar://cqhmgjS8RdVMIwSis8pOKno9BKJH6EJNDDrwrfJd6oc",
      arweaveTxIdCompressedAudio:
        "ar://cO8Pwsc56qUZNeJ37jIBILjXmR9CSPNp3DKjZomU08g",
      mimeType: "audio/x-wav",
      duration: 0.026,
      trackId: "b6c895f3-c4e0-4e84-8a18-ddce36d8512d",
    },
    {
      uuid: "98d45c77-c1ff-4264-8ad1-c0aa19bfe569",
      title: "B",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "27ee40a9-b42f-4cc1-9356-6b7e9fb5dc34",
          id: "0xb0f832e42427233f49d268329754a1c926cb15fc",
          name: "a9100x",
          handle: "a9100x",
        },
      ],
      order: 2,
      price: "1",
      trackTags: [],
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "89d56915-f12a-44fa-91c7-f919d8019c23",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          percentage: "50",
        },
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "561f60b9-72c8-4c94-b270-db1acf994ade",
          id: "0xb0f832e42427233f49d268329754a1c926cb15fc",
          name: "a9100x",
          handle: "a9100x",
          pictureUri: "ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq",
          percentage: "25",
        },
        {
          type: Collaborator_Types_Enum["Other"],
          uuid: "906edf98-f560-41e3-944b-626422d58ba0",
          id: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
          name: "ax9100",
          handle: "ax9100",
          pictureUri: "",
          percentage: "25",
        },
      ],
      jobId: "",
      arweaveTxIdLosslessAudio:
        "ar://yQZ8Q9eukj80EltY9D6VSLA0z29DKWoO9lgD2vS_bhA",
      arweaveTxIdCompressedAudio:
        "ar://N7hkrOoThtf237rKwWAL3kZX4Qz0zh7_ifwc6bCGecA",
      mimeType: "audio/x-wav",
      duration: 0.026,
      trackId: "98d45c77-c1ff-4264-8ad1-c0aa19bfe569",
    },
  ],
  releaseArtists: [],
  releaseSplits: [
    {
      id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      uuid: "7fc81f46-14c6-4c3d-bf1f-81348fda3203",
      type: Collaborator_Types_Enum.Artist,
      percentage: "55.56",
      handle: "alez",
      name: "A.L.E.Z",
      pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
    },
    {
      id: "0xb4a1f76711206ca7a5d0d27cccbfe8b721477df5",
      uuid: "75d56cbe-5574-4fdc-b6f3-53df18596b4f",
      type: Collaborator_Types_Enum["Other"],
      percentage: "22.22",
      handle: "ax9100",
      name: "ax9100",
      pictureUri: "",
    },
    {
      id: "0xeb54d707252ee9e26e6a4073680bf71154ce7ab5",
      uuid: "2d3ac64c-71f3-4de3-8a8b-878dbbd8b106",
      type: Collaborator_Types_Enum["Other"],
      percentage: "11.11",
      handle: "jzs",
      name: "jeremy",
      pictureUri: "ipfs://QmceA2HUmmKVwPzK6jCujZesRsdaAueispvz5RV6KezW4y",
    },
    {
      id: "0xb0f832e42427233f49d268329754a1c926cb15fc",
      uuid: "22de5d26-1cb6-4cd5-87f2-54ad62368ec6",
      type: Collaborator_Types_Enum["Other"],
      percentage: "11.11",
      handle: "a9100x",
      name: "a9100x",
      pictureUri: "ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq",
    },
  ],
  releaseId: RELEASE_ID,
  arweaveTxIdArtwork: "ar://9j2vLRBnWwn4ZAEWfKM7HcPpnW93Y6fC3mqZjGeydEir",
};

export const SINGLE_RELEASE_FORM: UploadFormValues = {
  releaseTitle: "single",
  releaseArtwork:
    "0x45fc43177eb8d9105d28d13ce95133845a7d163f-1fcc7124-c2e1-46fe-9b33-c9ae3f9e6945-144fd916",
  releaseType: RELEASE_TYPE.SINGLE,
  releasePrice: "1",
  releaseDescription: "",
  releaseLabel: "",
  releaseBuyToPlay: false,
  releaseGenre: "",
  releaseTags: ["test"],
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releaseDate: new Date("2025-02-14T16:01:30.633Z"),
  releaseCollaborators: [],
  releaseSplitAddress: "",
  tracks: [
    {
      uuid: "41b50bd8-e99e-47a7-a1a8-af45baa9d0ba",
      title: "zen-plus-20250123T223737Z",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "39afa36f-1e13-4508-8da1-f12d021c9ff5",
          id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
          name: "jzs rainbow",
          handle: "jzs-rainbow",
          pictureUri: "",
        },
      ],
      order: 1,
      price: "",
      collaborators: [],
      trackSplits: [
        {
          uuid: "38336626-e5c6-4055-848a-eefa9802e1bf",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          percentage: "0",
          type: Collaborator_Types_Enum.Artist,
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          isNewArtist: false,
          isEmailTaken: false,
        },
        {
          uuid: "27902e48-2c2b-4d3a-b7db-d6cd8efd8107",
          id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
          name: "jzs rainbow",
          handle: "jzs-rainbow",
          email: "",
          pictureUri: "",
          percentage: "0",
          type: Collaborator_Types_Enum.Artist,
          isNewArtist: false,
          isEmailTaken: false,
        },
      ],
      jobId:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-41b50bd8-e99e-47a7-a1a8-af45baa9d0ba-a338e009",
    },
  ],
  releaseArtists: [
    {
      uuid: "39afa36f-1e13-4508-8da1-f12d021c9ff5",
      id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
      name: "jzs rainbow",
      handle: "jzs-rainbow",
      pictureUri: "",
    },
  ],
  releaseSplits: [
    {
      type: Collaborator_Types_Enum.Artist,
      uuid: "1935630a-e1f0-47f9-9b61-68a5e8cc0e95",
      id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      name: "A.L.E.Z",
      handle: "alez",
      pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
      percentage: "75",
      isEmailTaken: false,
      isNewArtist: false,
    },
    {
      type: Collaborator_Types_Enum.Artist,
      uuid: "39e41bd3-8384-46f2-8779-974cd14ecc41",
      id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
      name: "jzs rainbow",
      handle: "jzs-rainbow",
      pictureUri: "",
      percentage: "25",
      email: "",
      isEmailTaken: false,
      isNewArtist: false,
    },
  ],
};

export const SINGLE_RELEASE_FORM_100_ALLOCATION: UploadFormValues = {
  releaseTitle: "single",
  releaseArtwork:
    "0x45fc43177eb8d9105d28d13ce95133845a7d163f-1fcc7124-c2e1-46fe-9b33-c9ae3f9e6945-144fd916",
  releaseType: RELEASE_TYPE.SINGLE,
  releasePrice: "1",
  releaseDescription: "",
  releaseLabel: "",
  releaseGenre: "",
  releaseTags: ["test"],
  releaseBuyToPlay: false,
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releaseDate: new Date("2025-02-14T16:01:30.633Z"),
  releaseCollaborators: [],
  releaseSplitAddress: "",
  tracks: [
    {
      uuid: "41b50bd8-e99e-47a7-a1a8-af45baa9d0ba",
      title: "zen-plus-20250123T223737Z",
      buyToPlay: false,
      trackArtists: [
        {
          uuid: "39afa36f-1e13-4508-8da1-f12d021c9ff5",
          id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
          name: "jzs rainbow",
          handle: "jzs-rainbow",
          pictureUri: "",
        },
      ],
      order: 1,
      price: "",
      collaborators: [],
      trackSplits: [
        {
          uuid: "38336626-e5c6-4055-848a-eefa9802e1bf",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          percentage: "0",
          type: Collaborator_Types_Enum.Artist,
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          isNewArtist: false,
          isEmailTaken: false,
        },
        {
          uuid: "27902e48-2c2b-4d3a-b7db-d6cd8efd8107",
          id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
          name: "jzs rainbow",
          handle: "jzs-rainbow",
          email: "",
          pictureUri: "",
          percentage: "0",
          type: Collaborator_Types_Enum.Artist,
          isNewArtist: false,
          isEmailTaken: false,
        },
      ],
      jobId:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-41b50bd8-e99e-47a7-a1a8-af45baa9d0ba-a338e009",
    },
  ],
  releaseArtists: [
    {
      uuid: "39afa36f-1e13-4508-8da1-f12d021c9ff5",
      id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
      name: "jzs rainbow",
      handle: "jzs-rainbow",
      pictureUri: "",
    },
  ],
  releaseSplits: [
    {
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
    {
      type: Collaborator_Types_Enum.Artist,
      uuid: "39e41bd3-8384-46f2-8779-974cd14ecc41",
      id: "0x4ada6a0bf6cd7914897999192b522975e91b6815",
      name: "jzs rainbow",
      handle: "jzs-rainbow",
      pictureUri: "",
      percentage: "0",
      email: "",
      isEmailTaken: false,
      isNewArtist: false,
    },
  ],
};

export const ALBUM_4_COMPOSITE_TEST: UploadFormValues = {
  releaseTitle: "test 4 split",
  releaseArtwork:
    "0x45fc43177eb8d9105d28d13ce95133845a7d163f-16abbdaa-2001-46e4-828c-f24ff62a80c2-f200415f",
  releaseType: RELEASE_TYPE.EP,
  releasePrice: "1",
  releaseDescription: "",
  releaseBuyToPlay: false,
  releaseLabel: "",
  releaseGenre: "",
  releaseTags: ["test"],
  releaseVisibility: RELEASE_VISIBILITY.PUBLIC,
  releaseCollaborators: [],
  releaseSplitAddress: "",
  tracks: [
    {
      uuid: "36a9696b-edb7-49c5-9218-53219bb22a9a",
      title: "A",
      trackArtists: [],
      buyToPlay: false,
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
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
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
      title: "B",
      trackArtists: [],
      order: 2,
      buyToPlay: false,
      price: "1",
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "3da9e063-be68-4da2-b165-dae56e544048",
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
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-8758e5be-f4dc-4440-8214-6be1c9a792af-66ba4fe5",
    },
    {
      uuid: "d1fbc1f4-4231-4166-91a6-81eddb3630ce",
      title: "C",
      buyToPlay: false,
      trackArtists: [],
      order: 3,
      price: "1",
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "5ed5e159-7bdd-4bd1-9c5f-109adb055b1e",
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
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-d1fbc1f4-4231-4166-91a6-81eddb3630ce-90f881e1",
    },
    {
      uuid: "94330567-2841-4daf-83bb-5556a1ca6e51",
      buyToPlay: false,
      title: "D",
      trackArtists: [
        {
          uuid: "d5abef23-7649-4c1a-a750-67d962745028",
          id: "0xb0f832e42427233f49d268329754a1c926cb15fc",
          name: "a9100x",
          handle: "a9100x",
          pictureUri: "ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq",
        },
      ],
      order: 4,
      price: "1",
      collaborators: [],
      trackSplits: [
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "3a840853-f788-495e-987c-694cde6eb49b",
          id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
          name: "A.L.E.Z",
          handle: "alez",
          pictureUri: "ipfs://QmVZzvRs4hfN2fnPHzvvrXLmLNmUE1SWrMcAS9Lq8PMXp4",
          percentage: "0",
          isEmailTaken: false,
          isNewArtist: false,
        },
        {
          type: Collaborator_Types_Enum.Artist,
          uuid: "dd3281eb-dae8-4d97-9538-bfff81867ed2",
          id: "0xb0f832e42427233f49d268329754a1c926cb15fc",
          name: "a9100x",
          handle: "a9100x",
          pictureUri: "ipfs://QmSw9KkSDNpX27S35ztRX8oPeMBnik2rWNwZAu3pSwgAkq",
          percentage: "100",
          email: "",
          isEmailTaken: false,
          isNewArtist: false,
        },
      ],
      jobId:
        "0x45fc43177eb8d9105d28d13ce95133845a7d163f-94330567-2841-4daf-83bb-5556a1ca6e51-33599438",
    },
  ],
  releaseArtists: [],
  releaseSplits: [],
};
