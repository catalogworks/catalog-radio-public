import { describe, it, expect } from "bun:test";
import { flattenPlayableTrack } from "@/utils/selectors/track";
import type { PlayableRelease, PlayableTrack } from "@/types/selectors";
import type { Address } from "viem";
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
} from "@/constants/chains";
import { CATALOG_URL } from "@/constants/links";
import { RELEASE_TYPE } from "@/constants/release";
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";

const ARTIST_ADDRESS: Address = "0x1234567890123456789012345678901234567890";
const COLLABORATOR_ADDRESS: Address =
  "0xabcdef1234567890abcdef1234567890abcdef12";
const TRACK_ID = "track-123";
const CONTRACT_ADDRESS: Address = "0x9876543210987654321098765432109876543210";

describe("flattenPlayableTrack", () => {
  it("should throw error when no track is provided", () => {
    expect(() => flattenPlayableTrack(null as any)).toThrow(
      "No track provided to flattenPlayableTrack()",
    );
  });

  it("should flatten a CR track with arweave audio", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Test Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "test-track",
      arweave_tx_id_compressed_audio: "arweave-audio-hash",
      arweave_tx_id_artwork: "arweave-artwork-hash",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Test Artist",
        handle: "testartist",
        picture_uri: "ipfs://artist-pic",
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.id).toBe(TRACK_ID);
    expect(result.title).toBe("Test Track");
    expect(result.pageTitle).toBe("Test Artist - Test Track");
    expect(result.duration).toBe(180);
    expect(result.formattedDuration).toBe("3:00");
    expect(result.audioSrc).toContain("arweave-audio-hash");
    expect(result.artworkSrc).toContain("arweave-artwork-hash");
    expect(result.artworkAlt).toBe("Artwork for Test Track by Test Artist");
    expect(result.backgroundSrc).toContain("arweave-artwork-hash");
    expect(result.backgroundAlt).toBe(
      "Background for Test Track by Test Artist",
    );
    expect(result.path).toBe("testartist/track/test-track");
    expect(result.url).toBe(CATALOG_URL + "testartist/track/test-track");
    expect(result.price).toBe(10);
    expect(result.isPlayable).toBe(true);
    expect(result.isCrTrack).toBe(true);
    expect(result.isLegacyTrack).toBe(false);
    expect(result.tokenContract).toBe(CONTRACT_ADDRESS);
    expect(result.tokenId).toBe("123");
    expect(result.cosignsEnabled).toBe(true);
    expect(result.creator.id).toBe(ARTIST_ADDRESS);
    expect(result.creator.name).toBe("Test Artist");
    expect(result.creator.handle).toBe("testartist");
    expect(result.creator.isLabel).toBe(false);
    expect(result.displayedCollaborators).toEqual([]);
    expect(result.collaborators).toEqual([]);
    expect(result.showCreator).toBe(true);
  });

  it("should flatten a legacy track with IPFS audio", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Legacy Track",
      duration: 240,
      price: 5,
      is_playable: true,
      chain_id: 1, // Ethereum mainnet (not Base)
      short_url: "legacy-track",
      ipfs_hash_lossy_audio: "ipfs-audio-hash",
      ipfs_hash_lossy_artwork: "ipfs-artwork-hash",
      contract_address: CONTRACT_ADDRESS,
      artist: {
        id: ARTIST_ADDRESS,
        name: "Legacy Artist",
        handle: "legacyartist",
        picture_uri: null,
        playback_limit: 5,
        is_label: false,
      },
      token: [
        {
          token_id: "456",
        },
      ],
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.id).toBe(TRACK_ID);
    expect(result.title).toBe("Legacy Track");
    expect(result.pageTitle).toBe("Legacy Artist - Legacy Track");
    expect(result.duration).toBe(240);
    expect(result.formattedDuration).toBe("4:00");
    expect(result.audioSrc).toContain("ipfs-audio-hash");
    expect(result.artworkSrc).toContain("ipfs-artwork-hash");
    expect(result.isCrTrack).toBe(false);
    expect(result.isLegacyTrack).toBe(true);
    expect(result.tokenId).toBe("456");
    expect(result.cosignsEnabled).toBe(false); // opted_out_of_cosigns not present
    expect(result.creator.playLimit).toBe(5);
    expect(result.creator.avatarUri).toBe(null);
  });

  it("should flatten a CR track with collaborators", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Collab Track",
      duration: 200,
      price: null,
      is_playable: true,
      chain_id: BASE_SEPOLIA_CHAIN_ID,
      short_url: "collab-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "789",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Main Artist",
        handle: "mainartist",
        picture_uri: "ipfs://pic",
        playback_limit: null,
        is_label: false,
      },
      collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_ADDRESS,
            name: "Collaborator Artist",
            handle: "collaborator",
            picture_uri: "ipfs://collab-pic",
          },
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.pageTitle).toBe(
      "Main Artist, Collaborator Artist - Collab Track",
    );
    expect(result.displayedCollaborators).toHaveLength(1);
    expect(result.displayedCollaborators[0].user.name).toBe(
      "Collaborator Artist",
    );
    expect(result.collaborators).toHaveLength(1);
    expect(result.collaborators[0].collaborator_id).toBe(COLLABORATOR_ADDRESS);
    expect(result.collaborators[0].type).toBe(Collaborator_Types_Enum.Artist);
    expect(result.showCreator).toBe(true);
  });

  it("should flatten a CR track with a single release", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Single Track",
      duration: 150,
      price: 15,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "single-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "111",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Artist Name",
        handle: "artisthandle",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      release: [
        {
          id: "release-1",
          type: RELEASE_TYPE.SINGLE,
          short_url: "single-release",
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.release).toBeDefined();
    expect(result.release?.id).toBe("release-1");
    expect(result.release?.type).toBe(RELEASE_TYPE.SINGLE);
    expect(result.release?.shortUrl).toBe("single-release");
    expect(result.path).toBe("artisthandle/release/single-release");
    expect(result.dynamicPath("single-release")).toBe(
      "artisthandle/release/single-release",
    );
  });

  it("should flatten a CR track with an album release", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Album Track",
      duration: 210,
      price: 20,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "album-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "222",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Album Artist",
        handle: "albumartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      release: [
        {
          id: "release-2",
          type: RELEASE_TYPE.ALBUM,
          short_url: "album-release",
        },
      ],
      opted_out_of_cosigns: true,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.release).toBeDefined();
    expect(result.release?.type).toBe(RELEASE_TYPE.ALBUM);
    expect(result.path).toBe(
      "albumartist/release/album-release/track/album-track",
    );
    expect(result.dynamicPath("album-release")).toBe(
      "albumartist/release/album-release/track/album-track",
    );
    expect(result.cosignsEnabled).toBe(false);
  });

  it("should flatten a CR track from a label artist", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Label Track",
      duration: 190,
      price: 12,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "label-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "333",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Record Label",
        handle: "recordlabel",
        picture_uri: "ipfs://label-pic",
        playback_limit: null,
        is_label: true,
      },
      collaborators: [
        {
          id: "collab-1",
          collaborator_id: COLLABORATOR_ADDRESS,
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: COLLABORATOR_ADDRESS,
            name: "Signed Artist",
            handle: "signedartist",
            picture_uri: "ipfs://artist-pic",
          },
        },
      ],
      release: [
        {
          id: "release-3",
          type: RELEASE_TYPE.EP,
          short_url: "ep-release",
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.pageTitle).toBe("Signed Artist - Label Track");
    expect(result.creator.isLabel).toBe(true);
    expect(result.showCreator).toBe(false); // Label creator not shown when there are collaborators
    expect(result.displayedCollaborators).toHaveLength(1);
  });

  it("should flatten a CR track with referral rewards enabled", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Referral Track",
      duration: 160,
      price: 8,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "referral-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "444",
      collaborators: [],
      referral_code: "hello",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Referral Artist",
        handle: "referralartist",
        picture_uri: null,
        playback_limit: null,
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
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.isReferralRewardsEnabled).toBe(true);
  });

  it("should flatten a CR track with background URI in release", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Background Track",
      duration: 175,
      price: 11,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "background-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      collaborators: [],
      token: null,
      nft_id: "555",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Background Artist",
        handle: "backgroundartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      release: [
        {
          id: "release-1",
          type: RELEASE_TYPE.SINGLE,
          short_url: "background-release",
          background_uri: "ipfs://background-image",
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.backgroundSrc).toContain("background-image");
    expect(result.backgroundSrc).not.toContain("arweave-artwork");
  });

  it("should flatten a track with null token_id when not available", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "No Token Track",
      duration: 185,
      price: 9,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "no-token-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      artist: {
        id: ARTIST_ADDRESS,
        name: "No Token Artist",
        handle: "notokenartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.tokenId).toBe(null);
  });

  it("should not show label creator when there are no collaborators and no compilation", () => {
    const mockTrack: PlayableTrack = {
      id: TRACK_ID,
      title: "Label Track",
      duration: 195,
      price: 13,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "label-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "666",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Label Artist",
        handle: "labelartist",
        picture_uri: null,
        playback_limit: null,
        is_label: true,
      },
      collaborators: [],
      release: [
        {
          id: "release-1",
          type: RELEASE_TYPE.ALBUM,
          short_url: "album-release",
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableTrack(mockTrack);

    expect(result.creator.isLabel).toBe(true);
    expect(result.showCreator).toBe(false); // Label not shown without collaborators on non-compilation
    expect(result.displayedCollaborators).toHaveLength(0);
  });
});
