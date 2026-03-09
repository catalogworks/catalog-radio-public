import { describe, it, expect, mock } from "bun:test";

import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { Address } from "viem";

// Additional imports for utils/collaborators.ts tests
import {
  getDisplayedCollaborators,
  getCollaboratorsString,
  getReleaseArtistsStringFromMetadata,
  getReleaseArtistsString,
  extractCollaboratorIdsFromDrafts,
  mergeCollaboratorsWithDrafts,
} from "@/utils/collaborators";
import type {
  RecordWithCollaborators,
  DashboardDraftRelease,
  ReleaseMetadata,
  PlayableRecord,
} from "@/types/selectors";
import type { BasicUser } from "@/types/users";
import type {
  Collaborator,
  DraftJsonbCollaborator,
} from "@/types/collaborators";
import { RELEASE_TYPE } from "@/constants/release";

// Tests for utils/collaborators.ts
const CREATOR_ADDRESS: Address = "0x1234567890123456789012345678901234567890";
const COLLABORATOR_1_ADDRESS: Address =
  "0xabcdef1234567890abcdef1234567890abcdef12";
const COLLABORATOR_2_ADDRESS: Address =
  "0x9876543210987654321098765432109876543210";

describe("getDisplayedCollaborators", () => {
  it("should return empty array when no release, track, or draft is provided", () => {
    const record: RecordWithCollaborators = {
      release: undefined,
      track: undefined,
      draft: undefined,
    } as any;

    const result = getDisplayedCollaborators(record);
    expect(result).toEqual([]);
  });

  it("should return collaborators from draft with missing ID", () => {
    const mockDraft = {
      collaborators: [
        {
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Collaborator One",
            handle: "collab1",
            picture_uri: "ipfs://pic1",
          },
        },
      ],
    };

    const record: RecordWithCollaborators = {
      draft: mockDraft as any,
    };

    const result = getDisplayedCollaborators(record);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("missingId");
    expect(result[0].user.name).toBe("Collaborator One");
  });

  it("should return collaborators from release", () => {
    const mockRelease = {
      release_collaborators: [
        {
          id: "collab-id-1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Release Collaborator",
            handle: "releasecollab",
            picture_uri: "ipfs://pic2",
          },
        },
      ],
    };

    const record: RecordWithCollaborators = {
      release: mockRelease as any,
    };

    const result = getDisplayedCollaborators(record);
    expect(result.length).toBe(1);
    expect(result[0].user.name).toBe("Release Collaborator");
  });

  it("should return collaborators from track", () => {
    const mockTrack = {
      collaborators: [
        {
          id: "track-collab-id",
          collaborator_id: COLLABORATOR_2_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_2_ADDRESS,
            name: "Track Collaborator",
            handle: "trackcollab",
            picture_uri: "ipfs://pic3",
          },
        },
      ],
    };

    const record: RecordWithCollaborators = {
      track: mockTrack as any,
    };

    const result = getDisplayedCollaborators(record);
    expect(result.length).toBe(1);
    expect(result[0].user.name).toBe("Track Collaborator");
  });

  it("should filter out collaborators with address-like names", () => {
    const mockRelease = {
      release_collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "0x1234567890123456789012345678901234567890", // address-like name
            handle: "user1",
            picture_uri: "ipfs://pic1",
          },
        },
        {
          id: "collab-2",
          collaborator_id: COLLABORATOR_2_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_2_ADDRESS,
            name: "Real Name",
            handle: "user2",
            picture_uri: "ipfs://pic2",
          },
        },
      ],
    };

    const record: RecordWithCollaborators = {
      release: mockRelease as any,
    };

    const result = getDisplayedCollaborators(record);
    expect(result.length).toBe(1);
    expect(result[0].user.name).toBe("Real Name");
  });

  it("should filter out non-artist collaborators", () => {
    const mockRelease = {
      release_collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Producer,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Producer",
            handle: "producer",
            picture_uri: "ipfs://pic1",
          },
        },
        {
          id: "collab-2",
          collaborator_id: COLLABORATOR_2_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_2_ADDRESS,
            name: "Artist",
            handle: "artist",
            picture_uri: "ipfs://pic2",
          },
        },
      ],
    };

    const record: RecordWithCollaborators = {
      release: mockRelease as any,
    };

    const result = getDisplayedCollaborators(record);
    expect(result.length).toBe(1);
    expect(result[0].user.name).toBe("Artist");
    expect(result[0].type).toBe(Collaborator_Types_Enum.Artist);
  });
});

describe("getCollaboratorsString", () => {
  it("should return empty string when no collaborators", () => {
    const result = getCollaboratorsString({
      collaborators: undefined,
      showComma: false,
    });
    expect(result).toBe("");
  });

  it("should return empty string when collaborators array is empty", () => {
    const result = getCollaboratorsString({
      collaborators: [],
      showComma: false,
    });
    expect(result).toBe("");
  });

  it("should return single collaborator name without comma", () => {
    const collaborators: Collaborator[] = [
      {
        id: "1",
        collaborator_id: COLLABORATOR_1_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_1_ADDRESS,
          name: "John Doe",
          handle: "johndoe",
          picture_uri: "ipfs://pic",
        },
      },
    ];

    const result = getCollaboratorsString({
      collaborators,
      showComma: false,
    });
    expect(result).toBe("John Doe");
  });

  it("should return single collaborator name with leading comma when showComma is true", () => {
    const collaborators: Collaborator[] = [
      {
        id: "1",
        collaborator_id: COLLABORATOR_1_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_1_ADDRESS,
          name: "John Doe",
          handle: "johndoe",
          picture_uri: "ipfs://pic",
        },
      },
    ];

    const result = getCollaboratorsString({
      collaborators,
      showComma: true,
    });
    expect(result).toBe(", John Doe");
  });

  it("should return multiple collaborator names joined by comma", () => {
    const collaborators: Collaborator[] = [
      {
        id: "1",
        collaborator_id: COLLABORATOR_1_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_1_ADDRESS,
          name: "John Doe",
          handle: "johndoe",
          picture_uri: "ipfs://pic1",
        },
      },
      {
        id: "2",
        collaborator_id: COLLABORATOR_2_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_2_ADDRESS,
          name: "Jane Smith",
          handle: "janesmith",
          picture_uri: "ipfs://pic2",
        },
      },
    ];

    const result = getCollaboratorsString({
      collaborators,
      showComma: false,
    });
    expect(result).toBe("John Doe, Jane Smith");
  });

  it("should return multiple collaborator names with leading comma when showComma is true", () => {
    const collaborators: Collaborator[] = [
      {
        id: "1",
        collaborator_id: COLLABORATOR_1_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_1_ADDRESS,
          name: "Artist One",
          handle: "artist1",
          picture_uri: "ipfs://pic1",
        },
      },
      {
        id: "2",
        collaborator_id: COLLABORATOR_2_ADDRESS,
        type: Collaborator_Types_Enum.Artist,
        user: {
          id: COLLABORATOR_2_ADDRESS,
          name: "Artist Two",
          handle: "artist2",
          picture_uri: "ipfs://pic2",
        },
      },
    ];

    const result = getCollaboratorsString({
      collaborators,
      showComma: true,
    });
    expect(result).toBe(", Artist One, Artist Two");
  });
});

describe("getReleaseArtistsStringFromMetadata", () => {
  it("should return only creator name for non-label without collaborators", () => {
    const release = {
      id: "release-1",
      creator: {
        id: CREATOR_ADDRESS,
        name: "Creator Artist",
        handle: "creator",
        is_label: false,
      },
      displayedCollaborators: [],
      type: RELEASE_TYPE.ALBUM,
      tracks_aggregate: {
        aggregate: {
          count: 0,
        },
      },
      release_collaborators: [],
    } as ReleaseMetadata;

    const result = getReleaseArtistsStringFromMetadata(release);
    expect(result).toBe("Creator Artist");
  });

  it("should return creator name and collaborators for non-label", () => {
    const release = {
      id: "release-2",
      creator: {
        id: CREATOR_ADDRESS,
        name: "Main Artist",
        handle: "main",
        is_label: false,
      },
      displayedCollaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Featured Artist",
            handle: "featured",
            picture_uri: "ipfs://pic",
          },
        },
      ],
      type: RELEASE_TYPE.SINGLE,
      tracks_aggregate: {
        aggregate: {
          count: 1,
        },
      },
      release_collaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Featured Artist",
            handle: "featured",
            picture_uri: "ipfs://pic",
          },
        },
      ],
    } as any;

    const result = getReleaseArtistsStringFromMetadata(release);
    expect(result).toBe("Main Artist, Featured Artist");
  });

  it("should return only collaborators for label release", () => {
    const release = {
      id: "release-3",
      creator: {
        id: CREATOR_ADDRESS,
        name: "Record Label",
        handle: "label",
        is_label: true,
      },
      displayedCollaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Label Artist",
            handle: "artist",
            picture_uri: "ipfs://pic",
          },
        },
      ],
      type: RELEASE_TYPE.EP,
      tracks_aggregate: {
        aggregate: {
          count: 3,
        },
      },
      release_collaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Label Artist",
            handle: "artist",
            picture_uri: "ipfs://pic",
          },
        },
      ],
    } as any;

    const result = getReleaseArtistsStringFromMetadata(release);
    expect(result).toBe("Label Artist");
  });

  it("should return label name and collaborators for compilation", () => {
    const release = {
      id: "release-4",
      creator: {
        id: CREATOR_ADDRESS,
        name: "Compilation Label",
        handle: "label",
        is_label: true,
      },
      displayedCollaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Compilation Artist",
            handle: "artist",
            picture_uri: "ipfs://pic",
          },
        },
      ],
      type: RELEASE_TYPE.COMPILATION,
      tracks_aggregate: {
        aggregate: {
          count: 10,
        },
      },
      release_collaborators: [
        {
          id: "1",
          collaborator_id: COLLABORATOR_1_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_1_ADDRESS,
            name: "Compilation Artist",
            handle: "artist",
            picture_uri: "ipfs://pic",
          },
        },
      ],
    } as any;

    const result = getReleaseArtistsStringFromMetadata(release);
    // For label compilations, showComma is false, so no comma between label and artist
    expect(result).toBe("Compilation LabelCompilation Artist");
  });

  it("should return only creator name when no collaborators", () => {
    const release = {
      id: "release-5",
      creator: {
        id: CREATOR_ADDRESS,
        name: "Solo Artist",
        handle: "solo",
        is_label: false,
      },
      displayedCollaborators: undefined,
      type: RELEASE_TYPE.ALBUM,
      tracks_aggregate: {
        aggregate: {
          count: 12,
        },
      },
      release_collaborators: [],
    } as ReleaseMetadata;

    const result = getReleaseArtistsStringFromMetadata(release);
    expect(result).toBe("Solo Artist");
  });
});

describe("getReleaseArtistsString", () => {
  it("should return creator name for release without collaborators", () => {
    const record = {
      release: {
        creator: {
          id: CREATOR_ADDRESS,
          name: "Album Creator",
          handle: "creator",
          is_label: false,
        },
        displayedCollaborators: [],
        type: RELEASE_TYPE.ALBUM,
        tracks: [],
        release_collaborators: [],
      },
    } as PlayableRecord;

    const result = getReleaseArtistsString(record);
    expect(result).toBe("Album Creator");
  });

  it("should return creator for track (track-level collaborators not included in release context)", () => {
    const record = {
      track: {
        artist: {
          id: CREATOR_ADDRESS,
          name: "Track Artist",
          handle: "trackartist",
          is_label: false,
        },
        collaborators: [],
      },
      release: {
        creator: {
          id: CREATOR_ADDRESS,
          name: "Track Artist",
          handle: "trackartist",
          is_label: false,
        },
        type: RELEASE_TYPE.ALBUM,
        tracks: [],
        release_collaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Track Collab",
              handle: "collab",
              picture_uri: "ipfs://pic",
            },
          },
        ],
        displayedCollaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Track Collab",
              handle: "collab",
              picture_uri: "ipfs://pic",
            },
          },
        ],
      },
    } as any;

    const result = getReleaseArtistsString(record);
    // When a track is present, only the track artist is returned
    expect(result).toBe("Track Artist");
  });

  it("should exclude creator name for label release (non-compilation)", () => {
    const record = {
      release: {
        creator: {
          id: CREATOR_ADDRESS,
          name: "Music Label",
          handle: "label",
          is_label: true,
        },
        displayedCollaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Label Artist",
              handle: "artist",
              picture_uri: "ipfs://pic",
            },
          },
        ],
        release_collaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Label Artist",
              handle: "artist",
              picture_uri: "ipfs://pic",
            },
          },
        ],
        type: RELEASE_TYPE.ALBUM,
        tracks: [],
      },
    } as any;

    const result = getReleaseArtistsString(record);
    expect(result).toBe("Label Artist");
  });

  it("should include creator name for label compilation release", () => {
    const record = {
      release: {
        creator: {
          id: CREATOR_ADDRESS,
          name: "Label Name",
          handle: "label",
          is_label: true,
        },
        displayedCollaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Various Artist",
              handle: "various",
              picture_uri: "ipfs://pic",
            },
          },
        ],
        release_collaborators: [
          {
            id: "1",
            collaborator_id: COLLABORATOR_1_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_1_ADDRESS,
              name: "Various Artist",
              handle: "various",
              picture_uri: "ipfs://pic",
            },
          },
        ],
        type: RELEASE_TYPE.COMPILATION,
        tracks: [],
      },
    } as any;

    const result = getReleaseArtistsString(record);
    // For label compilations, showComma is false, so no separator
    expect(result).toBe("Label NameVarious Artist");
  });

  it("should not treat track as compilation even if release is", () => {
    const record = {
      track: {
        artist: {
          id: CREATOR_ADDRESS,
          name: "Track Creator",
          handle: "creator",
          is_label: false,
        },
      },
      release: {
        creator: {
          id: CREATOR_ADDRESS,
          name: "Track Creator",
          handle: "creator",
          is_label: false,
        },
        type: RELEASE_TYPE.COMPILATION,
        displayedCollaborators: [],
        tracks: [],
        release_collaborators: [],
      },
    } as any;

    const result = getReleaseArtistsString(record);
    expect(result).toBe("Track Creator");
  });
});

describe("extractCollaboratorIdsFromDrafts", () => {
  it("should return empty array when drafts is empty", () => {
    const result = extractCollaboratorIdsFromDrafts([]);
    expect(result).toEqual([]);
  });

  it("should return empty array when no collaborators in drafts", () => {
    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        collaborators: null,
      } as any,
    ];

    const result = extractCollaboratorIdsFromDrafts(drafts);
    expect(result).toEqual([]);
  });

  it("should extract collaborator IDs from single draft", () => {
    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
          {
            collaboratorId: COLLABORATOR_2_ADDRESS,
            name: "Collab 2",
            collaboratorType: Collaborator_Types_Enum.Producer,
            handle: "collab2",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = extractCollaboratorIdsFromDrafts(drafts);
    expect(result).toEqual([COLLABORATOR_1_ADDRESS, COLLABORATOR_2_ADDRESS]);
  });

  it("should extract collaborator IDs from multiple drafts", () => {
    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
      {
        isDraft: true,
        collaborators: [
          {
            collaboratorId: COLLABORATOR_2_ADDRESS,
            name: "Collab 2",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab2",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = extractCollaboratorIdsFromDrafts(drafts);
    expect(result).toEqual([COLLABORATOR_1_ADDRESS, COLLABORATOR_2_ADDRESS]);
  });

  it("should skip drafts without collaborators", () => {
    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
      {
        isDraft: true,
        collaborators: null,
      } as any,
      {
        isDraft: true,
        collaborators: [
          {
            collaboratorId: COLLABORATOR_2_ADDRESS,
            name: "Collab 2",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab2",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = extractCollaboratorIdsFromDrafts(drafts);
    expect(result).toEqual([COLLABORATOR_1_ADDRESS, COLLABORATOR_2_ADDRESS]);
  });
});

describe("mergeCollaboratorsWithDrafts", () => {
  it("should return empty array when drafts is empty", () => {
    const users: BasicUser[] = [];
    const result = mergeCollaboratorsWithDrafts([], users);
    expect(result).toEqual([]);
  });

  it("should merge collaborators with matching users", () => {
    const users: BasicUser[] = [
      {
        id: COLLABORATOR_1_ADDRESS,
        name: "User One",
        handle: "user1",
        picture_uri: "ipfs://pic1",
      } as BasicUser,
      {
        id: COLLABORATOR_2_ADDRESS,
        name: "User Two",
        handle: "user2",
        picture_uri: "ipfs://pic2",
      } as BasicUser,
    ];

    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        id: "draft-1",
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = mergeCollaboratorsWithDrafts(drafts, users);
    expect(result.length).toBe(1);
    expect(result[0].collaborators.length).toBe(1);
    expect(result[0].collaborators[0]).toEqual({
      collaborator_id: COLLABORATOR_1_ADDRESS,
      type: Collaborator_Types_Enum.Artist,
      user: users[0],
    });
  });

  it("should skip collaborators without matching users", () => {
    const users: BasicUser[] = [
      {
        id: COLLABORATOR_1_ADDRESS,
        name: "User One",
        handle: "user1",
        picture_uri: "ipfs://pic1",
      } as BasicUser,
    ];

    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        id: "draft-1",
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
          {
            collaboratorId: COLLABORATOR_2_ADDRESS, // No matching user
            name: "Collab 2",
            collaboratorType: Collaborator_Types_Enum.Producer,
            handle: "collab2",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = mergeCollaboratorsWithDrafts(drafts, users);
    expect(result.length).toBe(1);
    expect(result[0].collaborators.length).toBe(1);
    expect(result[0].collaborators[0].user.id).toBe(COLLABORATOR_1_ADDRESS);
  });

  it("should handle drafts with no collaborators", () => {
    const users: BasicUser[] = [
      {
        id: COLLABORATOR_1_ADDRESS,
        name: "User One",
        handle: "user1",
        picture_uri: "ipfs://pic1",
      } as BasicUser,
    ];

    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        id: "draft-1",
        collaborators: null,
      } as any,
    ];

    const result = mergeCollaboratorsWithDrafts(drafts, users);
    expect(result.length).toBe(1);
    expect(result[0].collaborators).toEqual([]);
  });

  it("should handle multiple drafts with multiple collaborators", () => {
    const users: BasicUser[] = [
      {
        id: COLLABORATOR_1_ADDRESS,
        name: "User One",
        handle: "user1",
        picture_uri: "ipfs://pic1",
      } as BasicUser,
      {
        id: COLLABORATOR_2_ADDRESS,
        name: "User Two",
        handle: "user2",
        picture_uri: "ipfs://pic2",
      } as BasicUser,
    ];

    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        id: "draft-1",
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
      {
        isDraft: true,
        id: "draft-2",
        collaborators: [
          {
            collaboratorId: COLLABORATOR_2_ADDRESS,
            name: "Collab 2",
            collaboratorType: Collaborator_Types_Enum.Producer,
            handle: "collab2",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = mergeCollaboratorsWithDrafts(drafts, users);
    expect(result.length).toBe(2);
    expect(result[0].collaborators.length).toBe(1);
    expect(result[0].collaborators[0].user.id).toBe(COLLABORATOR_1_ADDRESS);
    expect(result[1].collaborators.length).toBe(1);
    expect(result[1].collaborators[0].user.id).toBe(COLLABORATOR_2_ADDRESS);
  });

  it("should preserve draft properties while adding merged collaborators", () => {
    const users: BasicUser[] = [
      {
        id: COLLABORATOR_1_ADDRESS,
        name: "User One",
        handle: "user1",
        picture_uri: "ipfs://pic1",
      } as BasicUser,
    ];

    const drafts: DashboardDraftRelease[] = [
      {
        isDraft: true,
        id: "draft-1",
        title: "Test Release",
        collaborators: [
          {
            collaboratorId: COLLABORATOR_1_ADDRESS,
            name: "Collab 1",
            collaboratorType: Collaborator_Types_Enum.Artist,
            handle: "collab1",
          },
        ] as DraftJsonbCollaborator[],
      } as any,
    ];

    const result = mergeCollaboratorsWithDrafts(drafts, users);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("draft-1");
    expect(result[0].title).toBe("Test Release");
    expect(result[0].isDraft).toBe(true);
    expect(result[0].collaborators.length).toBe(1);
  });
});
