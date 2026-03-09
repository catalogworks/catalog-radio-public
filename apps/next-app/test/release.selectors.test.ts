import { describe, it, expect } from "bun:test";
import {
  flattenPlayableRelease,
  flattenReleaseMetadata,
  extractTracksWithSalesFromReleases,
  getArchivedTracksWithSales,
  getValueReceived,
  sortByCreatedAt,
  sortByValueReceived,
  getTotalPurchases,
  getReleaseTags,
  getReleasePath,
  getDynamicReleasePath,
  getReleaseCreator,
  getReleaseReleaseDate,
  getReleasePrice,
  getReleasePurchaseDetails,
  getReleaseArtistText,
} from "@/utils/selectors/release";
import type {
  PlayableRelease,
  ReleaseMetadata,
  DashboardRelease,
  DashboardArchivedTrack,
  DashboardItem,
  ReleaseWithTags,
  ReleaseWithPath,
  ReleaseWithCreator,
  ReleaseWithReleaseDate,
  BuyableRelease,
  ReleaseWithArtists,
} from "@/types/selectors";
import type { Address } from "viem";
import { CATALOG_URL } from "@/constants/links";
import { RELEASE_TYPE } from "@/constants/release";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";

const ARTIST_ADDRESS: Address = "0x1234567890123456789012345678901234567890";
const COLLABORATOR_ADDRESS: Address =
  "0xabcdef1234567890abcdef1234567890abcdef12";
const CONTRACT_ADDRESS: Address = "0x9876543210987654321098765432109876543210";

describe("flattenPlayableRelease", () => {
  it("should flatten a basic release with tracks", () => {
    const mockRelease = {
      id: "release-1",
      title: "Test Album",
      short_url: "test-album",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "arweave-artwork-hash",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Album Artist",
        handle: "albumartist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 180,
            is_playable: true,
          },
        },
        {
          track: {
            id: "track-2",
            duration: 200,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [],
      price: 25,
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.id).toBe("release-1");
    expect(result.title).toBe("Test Album");
    expect(result.pageTitle).toBe("Album Artist - Test Album");
    expect(result.type).toBe(RELEASE_TYPE.ALBUM);
    expect(result.shortUrl).toBe("test-album");
    expect(result.path).toBe("albumartist/release/test-album");
    expect(result.url).toBe(CATALOG_URL + "albumartist/release/test-album");
    expect(result.numTracks).toBe(2);
    expect(result.price).toBe(25);
    expect(result.duration).toBe(380); // 180 + 200
    expect(result.formattedDuration).toBe("6:20");
    expect(result.isPlayable).toBe(true);
    expect(result.artworkSrc).toContain("arweave-artwork-hash");
    expect(result.artworkAlt).toBe("Artwork for Test Album by Album Artist");
    expect(result.backgroundSrc).toContain("arweave-artwork-hash");
    expect(result.backgroundAlt).toBe(
      "Background for Test Album by Album Artist",
    );
    expect(result.contractAddress).toBe(CONTRACT_ADDRESS);
    expect(result.creator.id).toBe(ARTIST_ADDRESS);
    expect(result.creator.name).toBe("Album Artist");
    expect(result.creator.isLabel).toBe(false);
    expect(result.collaborators).toEqual([]);
    expect(result.displayedCollaborators).toEqual([]);
    expect(result.showCreator).toBe(true);
    expect(result.tracks).toHaveLength(2);
    expect(result.releaseTracks).toHaveLength(2);
  });

  it("should flatten a release with collaborators", () => {
    const mockRelease = {
      id: "release-2",
      title: "Collab Album",
      short_url: "collab-album",
      type: RELEASE_TYPE.EP,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Main Artist",
        handle: "mainartist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 150,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_ADDRESS,
            name: "Featured Artist",
            handle: "featured",
            picture_uri: "ipfs://pic",
          },
        },
      ],
      price: 15,
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.pageTitle).toBe(
      "Main Artist, Featured Artist - Collab Album",
    );
    expect(result.collaborators).toHaveLength(1);
    expect(result.collaborators[0].collaborator_id).toBe(COLLABORATOR_ADDRESS);
    expect(result.displayedCollaborators).toHaveLength(1);
    expect(result.displayedCollaborators[0].user.name).toBe("Featured Artist");
  });

  it("should flatten a label release", () => {
    const mockRelease = {
      id: "release-3",
      title: "Label Release",
      short_url: "label-release",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Record Label",
        handle: "recordlabel",
        is_label: true,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 200,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_ADDRESS,
            name: "Signed Artist",
            handle: "signedartist",
            picture_uri: "ipfs://pic",
          },
        },
      ],
      price: 20,
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.pageTitle).toBe("Signed Artist - Label Release");
    expect(result.creator.isLabel).toBe(true);
    expect(result.showCreator).toBe(false); // Label not shown when there are collaborators
  });

  it("should flatten a compilation release", () => {
    const mockRelease = {
      id: "release-4",
      title: "Various Artists",
      short_url: "various-artists",
      type: RELEASE_TYPE.COMPILATION,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Compilation Label",
        handle: "complabel",
        is_label: true,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 180,
            is_playable: true,
          },
        },
        {
          track: {
            id: "track-2",
            duration: 190,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [],
      price: 30,
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.type).toBe(RELEASE_TYPE.COMPILATION);
    expect(result.pageTitle).toBe("Compilation Label - Various Artists");
    expect(result.showCreator).toBe(true); // Show label for compilation without collaborators
  });

  it("should flatten a release with background URI", () => {
    const mockRelease = {
      id: "release-5",
      title: "Background Release",
      short_url: "background-release",
      type: RELEASE_TYPE.SINGLE,
      artwork_uri: "arweave-artwork",
      background_uri: "ipfs://background-image",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 160,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.backgroundSrc).toContain("background-image");
    expect(result.backgroundSrc).not.toContain("arweave-artwork");
  });

  it("should flatten a release with referral rewards enabled", () => {
    const mockRelease = {
      id: "release-6",
      title: "Referral Release",
      short_url: "referral-release",
      type: RELEASE_TYPE.SINGLE,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
        cr_contracts: [
          {
            crc: [
              {
                is_referral_reward_enabled: true,
              },
            ],
          },
        ],
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 170,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.isReferralRewardsEnabled).toBe(true);
  });

  it("should handle release with tracks_aggregate for numTracks", () => {
    const mockRelease = {
      id: "release-7",
      title: "Aggregate Release",
      short_url: "aggregate-release",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
      },
      tracks: [],
      tracks_aggregate: {
        aggregate: {
          count: 10,
        },
      },
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.numTracks).toBe(10);
  });

  it("should mark release as not playable when no tracks are playable", () => {
    const mockRelease = {
      id: "release-8",
      title: "Not Playable Release",
      short_url: "not-playable",
      type: RELEASE_TYPE.SINGLE,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 180,
            is_playable: false,
          },
        },
      ],
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.isPlayable).toBe(false);
  });

  it("should generate correct dynamic path", () => {
    const mockRelease = {
      id: "release-9",
      title: "Dynamic Path Release",
      short_url: "dynamic-release",
      type: RELEASE_TYPE.EP,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            duration: 150,
            is_playable: true,
          },
        },
      ],
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRelease(mockRelease);

    expect(result.dynamicPath("custom-url")).toBe("artist/release/custom-url");
  });
});

describe("release selector functions", () => {
  describe("flattenReleaseMetadata", () => {
    it("should flatten release metadata correctly", () => {
      const mockRelease = {
        id: "release-1",
        title: "Metadata Release",
        short_url: "metadata-release",
        type: RELEASE_TYPE.ALBUM,
        artwork_uri: "arweave-artwork",
        creator: {
          id: ARTIST_ADDRESS,
          name: "Artist",
          handle: "artist",
          is_label: false,
        },
        tracks_aggregate: {
          aggregate: {
            count: 5,
          },
        },
        release_collaborators: [],
      } as ReleaseMetadata;

      const result = flattenReleaseMetadata(mockRelease);

      expect(result.id).toBe("release-1");
      expect(result.title).toBe("Metadata Release");
      expect(result.creator.id).toBe(ARTIST_ADDRESS);
      expect(result.creator.isLabel).toBe(false);
      expect(result.url).toBe(CATALOG_URL + "artist/release/metadata-release");
      expect(result.numTracks).toBe(5);
      expect(result.artworkSrc).toContain("arweave-artwork");
      expect(result.pageTitle).toBe("Artist - Metadata Release");
      expect(result.displayedCollaborators).toEqual([]);
      expect(result.type).toBe(RELEASE_TYPE.ALBUM);
    });

    it("should default to 0 tracks when tracks_aggregate is missing", () => {
      const mockRelease = {
        id: "release-2",
        title: "No Tracks",
        short_url: "no-tracks",
        type: RELEASE_TYPE.SINGLE,
        artwork_uri: "arweave-artwork",
        creator: {
          id: ARTIST_ADDRESS,
          name: "Artist",
          handle: "artist",
          is_label: false,
        },
        tracks_aggregate: {
          aggregate: {
            count: null,
          },
        },
        release_collaborators: [],
      } as ReleaseMetadata;

      const result = flattenReleaseMetadata(mockRelease);

      expect(result.numTracks).toBe(0);
    });
  });

  describe("extractTracksWithSalesFromReleases", () => {
    it("should extract tracks with sales from multi-track releases", () => {
      const userId: Address = ARTIST_ADDRESS;
      const releases = [
        {
          tracks: [
            {
              track: {
                id: "track-1",
                artist: { id: userId.toLowerCase() },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 100 }],
              },
            },
            {
              track: {
                id: "track-2",
                artist: { id: userId.toLowerCase() },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 50 }],
              },
            },
          ],
        },
      ] as DashboardRelease[];

      const result = extractTracksWithSalesFromReleases(releases, userId);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe("track-1");
      expect(result[1].id).toBe("track-2");
    });

    it("should skip single-track releases", () => {
      const userId: Address = ARTIST_ADDRESS;
      const releases = [
        {
          tracks: [
            {
              track: {
                id: "track-1",
                artist: { id: userId.toLowerCase() },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 100 }],
              },
            },
          ],
        },
      ] as DashboardRelease[];

      const result = extractTracksWithSalesFromReleases(releases, userId);

      expect(result).toHaveLength(0);
    });

    it("should skip tracks without sales", () => {
      const userId: Address = ARTIST_ADDRESS;
      const releases = [
        {
          tracks: [
            {
              track: {
                id: "track-1",
                artist: { id: userId.toLowerCase() },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 0 }],
              },
            },
            {
              track: {
                id: "track-2",
                artist: { id: userId.toLowerCase() },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 100 }],
              },
            },
          ],
        },
      ] as DashboardRelease[];

      const result = extractTracksWithSalesFromReleases(releases, userId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("track-2");
    });

    it("should include tracks where user is a collaborator", () => {
      const userId: Address = ARTIST_ADDRESS;
      const releases = [
        {
          tracks: [
            {
              track: {
                id: "track-1",
                artist: { id: "other-artist" },
                collaborators: [{ collaborator_id: userId.toLowerCase() }],
                cr_token: [{ total_value_received_by_artist: 100 }],
              },
            },
            {
              track: {
                id: "track-2",
                artist: { id: "other-artist" },
                collaborators: [],
                cr_token: [{ total_value_received_by_artist: 100 }],
              },
            },
          ],
        },
      ] as DashboardRelease[];

      const result = extractTracksWithSalesFromReleases(releases, userId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("track-1");
    });
  });

  describe("getArchivedTracksWithSales", () => {
    it("should filter tracks with cr_album_archived", () => {
      const tracks = [
        {
          id: "track-1",
          cr_album_archived: [{ id: "archived-1" }],
        },
        {
          id: "track-2",
          cr_album_archived: null,
        },
      ] as DashboardArchivedTrack[];

      const result = getArchivedTracksWithSales(tracks);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("track-1");
    });

    it("should filter tracks with sales", () => {
      const tracks = [
        {
          id: "track-1",
          cr_token: [{ total_value_received_by_artist: 100 }],
        },
        {
          id: "track-2",
          cr_token: [{ total_value_received_by_artist: 0 }],
        },
      ] as DashboardArchivedTrack[];

      const result = getArchivedTracksWithSales(tracks);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("track-1");
    });
  });

  describe("getValueReceived", () => {
    it("should get value from cr_token for track items", () => {
      const item = {
        cr_token: [{ total_value_received_by_artist: 100 }],
      } as DashboardItem;

      const result = getValueReceived(item);

      expect(result).toBe(100);
    });

    it("should sum cr_token and cr_album_archived for archived tracks", () => {
      const item = {
        cr_token: [{ total_value_received_by_artist: 100 }],
        cr_album_archived: [{ total_value_received_by_artist: 50 }],
      } as DashboardItem;

      const result = getValueReceived(item);

      expect(result).toBe(150);
    });

    it("should get value from release_album_ids for releases", () => {
      const item = {
        release_album_ids: [
          { cr_album: [{ total_value_received_by_artist: 100 }] },
          { cr_album: [{ total_value_received_by_artist: 50 }] },
        ],
        tracks: [{ track: {} }, { track: {} }],
      } as DashboardItem;

      const result = getValueReceived(item);

      expect(result).toBe(150);
    });

    it("should include track value for single releases", () => {
      const item = {
        release_album_ids: [
          { cr_album: [{ total_value_received_by_artist: 100 }] },
        ],
        tracks: [
          { track: { cr_token: [{ total_value_received_by_artist: 50 }] } },
        ],
      } as DashboardItem;

      const result = getValueReceived(item);

      expect(result).toBe(150);
    });

    it("should return 0 for items with no value", () => {
      const item = {} as DashboardItem;

      const result = getValueReceived(item);

      expect(result).toBe(0);
    });
  });

  describe("sortByCreatedAt", () => {
    it("should sort items by created_at descending", () => {
      const items = [
        { id: "1", created_at: "2024-01-01" },
        { id: "2", created_at: "2024-03-01" },
        { id: "3", created_at: "2024-02-01" },
      ] as DashboardItem[];

      const result = sortByCreatedAt(items);

      expect(result[0].id).toBe("2"); // Most recent
      expect(result[1].id).toBe("3");
      expect(result[2].id).toBe("1"); // Oldest
    });
  });

  describe("sortByValueReceived", () => {
    it("should sort items by value received descending", () => {
      const items = [
        { id: "1", cr_token: [{ total_value_received_by_artist: 50 }] },
        { id: "2", cr_token: [{ total_value_received_by_artist: 200 }] },
        { id: "3", cr_token: [{ total_value_received_by_artist: 100 }] },
      ] as DashboardItem[];

      const result = sortByValueReceived(items);

      expect(result[0].id).toBe("2"); // Highest value
      expect(result[1].id).toBe("3");
      expect(result[2].id).toBe("1"); // Lowest value
    });
  });

  describe("getTotalPurchases", () => {
    it("should calculate total purchases from releases and archived tracks", () => {
      const releases = [
        {
          release_album_ids: [{ cr_album: [{ total_purchased: 10 }] }],
          tracks: [
            { track: { cr_token: [{ total_purchased: 5 }] } },
            { track: { cr_token: [{ total_purchased: 3 }] } },
          ],
        },
      ] as DashboardRelease[];

      const archivedTracks = [
        { cr_token: [{ total_purchased: 2 }] },
        { cr_token: [{ total_purchased: 1 }] },
      ] as DashboardArchivedTrack[];

      const result = getTotalPurchases(releases, archivedTracks);

      expect(result).toBe(21); // 10 + 5 + 3 + 2 + 1
    });

    it("should handle empty arrays", () => {
      const result = getTotalPurchases([], []);

      expect(result).toBe(0);
    });

    it("should handle missing purchase data", () => {
      const releases = [
        {
          tracks: [{ track: {} }, { track: {} }],
        },
      ] as DashboardRelease[];

      const result = getTotalPurchases(releases, []);

      expect(result).toBe(0);
    });
  });

  describe("getReleaseTags", () => {
    it("should extract tags from release", () => {
      const release = {
        tags: [
          { tag: { id: "1", name: "Electronic" } },
          { tag: { id: "2", name: "House" } },
        ],
      } as ReleaseWithTags;

      const result = getReleaseTags(release);

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe("Electronic");
      expect(result[1].name).toBe("House");
    });

    it("should return empty array when no tags", () => {
      const release = {
        tags: [],
      } as ReleaseWithTags;

      const result = getReleaseTags(release);

      expect(result).toEqual([]);
    });
  });

  describe("getReleasePath", () => {
    it("should generate correct release path", () => {
      const release = {
        creator: { handle: "artist" },
        short_url: "my-release",
      } as ReleaseWithPath;

      const result = getReleasePath(release);

      expect(result).toBe("artist/release/my-release");
    });
  });

  describe("getDynamicReleasePath", () => {
    it("should generate dynamic path function", () => {
      const release = {
        creator: { handle: "artist" },
      } as ReleaseWithPath;

      const pathFn = getDynamicReleasePath(release);

      expect(pathFn("custom-url")).toBe("artist/release/custom-url");
      expect(pathFn("another-url")).toBe("artist/release/another-url");
    });
  });

  describe("getReleaseCreator", () => {
    it("should extract and format creator", () => {
      const release = {
        creator: {
          id: ARTIST_ADDRESS,
          name: "Artist Name",
          handle: "artisthandle",
        },
      } as ReleaseWithCreator;

      const result = getReleaseCreator(release);

      expect(result.id).toBe(ARTIST_ADDRESS);
      expect(result.name).toBe("Artist Name");
      expect(result.handle).toBe("artisthandle");
    });
  });

  describe("getReleaseReleaseDate", () => {
    it("should format release date", () => {
      const release = {
        release_date: "2024-01-15T12:00:00Z",
      } as ReleaseWithReleaseDate;

      const result = getReleaseReleaseDate(release);

      expect(result.releasedAtTimestamp).toBe("2024-01-15T12:00:00Z");
      expect(result.formattedReleaseDate).toBeDefined();
    });

    it("should use current date when release_date is missing", () => {
      const release = {} as ReleaseWithReleaseDate;

      const result = getReleaseReleaseDate(release);

      expect(result.releasedAtTimestamp).toBeDefined();
      expect(result.formattedReleaseDate).toBeDefined();
    });
  });

  describe("getReleasePrice", () => {
    it("should format release price", () => {
      const release = {
        price: 25,
      } as BuyableRelease;

      const result = getReleasePrice(release);

      expect(result.price).toBe(25);
      expect(result.formattedPrice).toContain("25");
    });
  });

  describe("getReleasePurchaseDetails", () => {
    it("should get purchase details with pending edits", () => {
      const release = {
        album_id: "album-123",
        album_mint_configurations: [{ transaction_id: null }],
      } as BuyableRelease;

      const result = getReleasePurchaseDetails(release);

      expect(result.albumId).toBe("album-123");
      expect(result.hasPendingEdits).toBe(true);
    });

    it("should get purchase details without pending edits", () => {
      const release = {
        album_id: "album-456",
        album_mint_configurations: [{ transaction_id: "tx-123" }],
      } as BuyableRelease;

      const result = getReleasePurchaseDetails(release);

      expect(result.albumId).toBe("album-456");
      expect(result.hasPendingEdits).toBe(false);
    });

    it("should handle missing album_mint_configurations", () => {
      const release = {
        album_id: "album-789",
      } as BuyableRelease;

      const result = getReleasePurchaseDetails(release);

      expect(result.albumId).toBe("album-789");
      expect(result.hasPendingEdits).toBe(true);
    });
  });

  describe("getReleaseArtistText", () => {
    it("should return creator name for compilations", () => {
      const release = {
        type: RELEASE_TYPE.COMPILATION,
        creator: { name: "Various Artists", is_label: true },
        release_collaborators: [],
      } as ReleaseWithArtists;

      const result = getReleaseArtistText(release);

      expect(result).toBe("Various Artists");
    });

    it("should return collaborators for label releases", () => {
      const release = {
        type: RELEASE_TYPE.ALBUM,
        creator: { name: "Label", is_label: true },
        release_collaborators: [
          {
            id: "collab-1",
            collaborator_id: COLLABORATOR_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_ADDRESS,
              name: "Artist One",
              handle: "artist1",
              picture_uri: null,
            },
          },
        ],
      } as ReleaseWithArtists;

      const result = getReleaseArtistText(release);

      expect(result).toBe("Artist One");
    });

    it("should return creator and collaborators for non-label releases", () => {
      const release = {
        type: RELEASE_TYPE.EP,
        creator: { name: "Main Artist", is_label: false },
        release_collaborators: [
          {
            id: "collab-1",
            collaborator_id: COLLABORATOR_ADDRESS,
            type: Collaborator_Types_Enum.Artist,
            user: {
              id: COLLABORATOR_ADDRESS,
              name: "Featured Artist",
              handle: "featured",
              picture_uri: null,
            },
          },
        ],
      } as ReleaseWithArtists;

      const result = getReleaseArtistText(release);

      expect(result).toBe("Main Artist, Featured Artist");
    });

    it("should return only creator when no collaborators", () => {
      const release = {
        type: RELEASE_TYPE.SINGLE,
        creator: { name: "Solo Artist", is_label: false },
        release_collaborators: [],
      } as ReleaseWithArtists;

      const result = getReleaseArtistText(release);

      expect(result).toBe("Solo Artist");
    });
  });
});
