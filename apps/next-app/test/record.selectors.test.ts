import { describe, it, expect } from "bun:test";
import { flattenPlayableRecord } from "@/utils/selectors/record";
import type { PlayableRelease, PlayableTrack } from "@/types/selectors";
import type { Address } from "viem";
import { BASE_MAINNET_CHAIN_ID } from "@/constants/chains";
import { RELEASE_TYPE } from "@/constants/release";

const ARTIST_ADDRESS: Address = "0x1234567890123456789012345678901234567890";
const TRACK_ID = "track-123";
const CONTRACT_ADDRESS: Address = "0x9876543210987654321098765432109876543210";

describe("flattenPlayableRecord", () => {
  it("should flatten a record with only a release", () => {
    const mockRelease = {
      id: "release-1",
      title: "Release Only",
      short_url: "release-only",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Release Artist",
        handle: "releaseartist",
        is_label: false,
      },
      tracks: [
        {
          track: {
            id: "track-1",
            title: "Track 1",
            duration: 180,
            is_playable: true,
            chain_id: BASE_MAINNET_CHAIN_ID,
            short_url: "track-1",
            arweave_tx_id_compressed_audio: "arweave-audio",
            arweave_tx_id_artwork: "arweave-artwork",
            contract_address: CONTRACT_ADDRESS,
            nft_id: "1",
            artist: {
              id: ARTIST_ADDRESS,
              name: "Release Artist",
              handle: "releaseartist",
              picture_uri: null,
              playback_limit: null,
              is_label: false,
            },
            opted_out_of_cosigns: false,
          },
        },
        {
          track: {
            id: "track-2",
            title: "Track 2",
            duration: 200,
            is_playable: true,
            chain_id: BASE_MAINNET_CHAIN_ID,
            short_url: "track-2",
            arweave_tx_id_compressed_audio: "arweave-audio",
            arweave_tx_id_artwork: "arweave-artwork",
            contract_address: CONTRACT_ADDRESS,
            nft_id: "2",
            artist: {
              id: ARTIST_ADDRESS,
              name: "Release Artist",
              handle: "releaseartist",
              picture_uri: null,
              playback_limit: null,
              is_label: false,
            },
            opted_out_of_cosigns: false,
          },
        },
      ],
      release_collaborators: [],
      price: 20,
    } as PlayableRelease;

    const result = flattenPlayableRecord({ release: mockRelease });

    expect(result.id).toBe("release-1");
    expect(result.title).toBe("Release Only");
    expect(result.creator.name).toBe("Release Artist");
    expect(result.numTracks).toBe(2);
    expect(result.duration).toBe(380); // 180 + 200
    expect(result.price).toBe(20);
    expect(result.queue).toHaveLength(2);
    expect(result.queue[0].id).toBe("track-1");
    expect(result.queue[1].id).toBe("track-2");
    expect(result.release).toBe(mockRelease);
    expect(result.track).toBeUndefined();
  });

  it("should flatten a record with only a track", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Track Only",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "track-only",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Track Artist",
        handle: "trackartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableRecord({ track: mockTrack });

    expect(result.id).toBe(TRACK_ID);
    expect(result.title).toBe("Track Only");
    expect(result.creator.name).toBe("Track Artist");
    expect(result.numTracks).toBe(1);
    expect(result.duration).toBe(180);
    expect(result.price).toBe(10);
    expect(result.queue).toHaveLength(1);
    expect(result.queue[0]).toBe(mockTrack);
    expect(result.track).toBe(mockTrack);
    expect(result.release).toBeUndefined();
  });

  it("should prioritize track data over release data when both are present", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Track Title",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "track-url",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "track-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Track Artist",
        handle: "trackartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const mockRelease = {
      id: "release-1",
      title: "Release Title",
      short_url: "release-url",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "release-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Release Artist",
        handle: "releaseartist",
        is_label: false,
      },
      tracks: [
        {
          track: mockTrack,
        },
      ],
      release_collaborators: [],
      price: 20,
    } as PlayableRelease;

    const result = flattenPlayableRecord({
      release: mockRelease,
      track: mockTrack,
    });

    // Track values should take priority
    expect(result.id).toBe(TRACK_ID);
    expect(result.title).toBe("Track Title");
    expect(result.price).toBe(10);
    expect(result.duration).toBe(180);
    expect(result.artworkSrc).toContain("track-artwork");
    expect(result.numTracks).toBe(1); // track present = 1
    expect(result.queue).toHaveLength(1); // release queue
  });

  it("should throw error when creator is missing from both track and release", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "No Creator Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "no-creator",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: null, // No artist/creator
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    expect(() => flattenPlayableRecord({ track: mockTrack })).toThrow();
  });

  it("should set purchasesDisabled for legacy tracks with cosigns disabled", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Legacy Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: 1, // Ethereum (legacy)
      short_url: "legacy-track",
      ipfs_hash_lossy_audio: "ipfs-audio",
      ipfs_hash_lossy_artwork: "ipfs-artwork",
      contract_address: CONTRACT_ADDRESS,
      artist: {
        id: ARTIST_ADDRESS,
        name: "Legacy Artist",
        handle: "legacyartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      // opted_out_of_cosigns not present = cosigns disabled
    } as PlayableTrack;

    const result = flattenPlayableRecord({ track: mockTrack });

    expect(result.isLegacyTrack).toBe(true);
    expect(result.purchasesDisabled).toBe(true);
  });

  it("should not set purchasesDisabled for CR tracks", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "CR Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "cr-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "CR Artist",
        handle: "crartist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableRecord({ track: mockTrack });

    expect(result.isCrTrack).toBe(true);
    expect(result.purchasesDisabled).toBe(false);
  });

  it("should generate correct formatted price", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Priced Track",
      duration: 180,
      price: 25.5,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "priced-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableRecord({ track: mockTrack });

    expect(result.price).toBe(25.5);
    expect(result.formattedPrice).toContain("25");
  });

  it("should generate twitter share URLs", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Share Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "share-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const result = flattenPlayableRecord({ track: mockTrack });

    expect(result.twitterHref).toContain("x.com");
    expect(typeof result.getTwitterHref).toBe("function");
    expect(result.getTwitterHref("ref123")).toContain("ref123");
  });

  it("should handle release path correctly when track is present", () => {
    const mockTrack = {
      id: TRACK_ID,
      title: "Path Track",
      duration: 180,
      price: 10,
      is_playable: true,
      chain_id: BASE_MAINNET_CHAIN_ID,
      short_url: "path-track",
      arweave_tx_id_compressed_audio: "arweave-audio",
      arweave_tx_id_artwork: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      nft_id: "123",
      artist: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        picture_uri: null,
        playback_limit: null,
        is_label: false,
      },
      release: [
        {
          id: "release-1",
          type: RELEASE_TYPE.ALBUM,
          short_url: "album-url",
        },
      ],
      opted_out_of_cosigns: false,
    } as PlayableTrack;

    const mockRelease = {
      id: "release-1",
      title: "Album",
      short_url: "album-url",
      type: RELEASE_TYPE.ALBUM,
      artwork_uri: "arweave-artwork",
      contract_address: CONTRACT_ADDRESS,
      creator: {
        id: ARTIST_ADDRESS,
        name: "Artist",
        handle: "artist",
        is_label: false,
      },
      tracks: [{ track: mockTrack }],
      release_collaborators: [],
    } as PlayableRelease;

    const result = flattenPlayableRecord({
      release: mockRelease,
      track: mockTrack,
    });

    expect(result.path).toBe("artist/release/album-url/track/path-track");
    expect(result.releasePath).toBe("artist/release/album-url");
  });
});
