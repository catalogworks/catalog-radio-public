// Utils
import {
  calculateTotalSplitEarnings,
  doesReleaseHaveNoEarnings,
  getSplitAddressesWithoutEarnings,
} from "@/utils/splits";
import { getValueReceived } from "@/utils/selectors/release";
import { describe, it, expect } from "bun:test";

// Types
import { Collaborator_Types_Enum } from "@/gql/types/__generated__/hasura/graphql";
import type { DashboardRelease } from "@/types/selectors";
import type { SplitConfig } from "@/types/splits";
import type { Address } from "viem";

const createDashboardRelease = (
  { id, title, userId }: { id: string; title: string; userId: Address },
  tracks: DashboardRelease["tracks"],
  release_collaborators: DashboardRelease["release_collaborators"],
  splits: DashboardRelease["splits"] | undefined,
  cr_album: DashboardRelease["release_album_ids"][0]["cr_album"][0],
): DashboardRelease => {
  return {
    id,
    title,
    artwork_uri: "artwork",
    is_hidden_by_catalog: false,
    is_hidden_by_artist: false,
    release_date: "2024-01-02",
    created_at: "2024-01-02",
    type: "Single",
    short_url: "yo",
    splits,
    creator: {
      id: userId,
      handle: "creator",
      name: "creator",
      is_label: false,
    },
    release_collaborators,
    tracks,
    release_album_ids: [
      {
        cr_album: [cr_album],
      },
    ],
  };
};

const createTrack = ({
  title,
  id,
  splits,
  collaborators,
  cr_token,
  userId,
}: {
  id: string;
  title: string;
  userId: string;
  cr_token: DashboardRelease["tracks"][0]["track"]["cr_token"][0];
  collaborators: DashboardRelease["tracks"][0]["track"]["collaborators"];
  splits: DashboardRelease["tracks"][0]["track"]["splits"];
}): DashboardRelease["tracks"][0] => {
  return {
    id,
    track: {
      is_hidden_by_catalog: false,
      id,
      private: false,
      mime_type: "mimetype",
      cr_album_archived: [],
      title,
      splits,
      short_url: "yo",
      artist: {
        id: userId,
        handle: "creator",
        name: "creator",
        is_label: false,
      },
      collaborators,
      cr_token: [cr_token],
    },
  };
};

describe("doesReleaseHaveNoEarnings", () => {
  it("should detect a release with earnings", () => {
    const release: DashboardRelease = createDashboardRelease(
      { id: "id1", title: "test release", userId: "0x1" },
      [],
      [],
      undefined,
      {
        album_id: "5",
        total_purchased: 1,
        total_value_received_by_artist: 100,
        cr_album_purchaseds: [],
      },
    );

    expect(doesReleaseHaveNoEarnings(release)).toBe(false);
  });

  it("should detect a release without earnings", () => {
    const release: DashboardRelease = createDashboardRelease(
      { id: "id1", title: "test release", userId: "0x1" },
      [],
      [],
      undefined,
      {
        album_id: "5",
        total_purchased: 1,
        total_value_received_by_artist: 0,
        cr_album_purchaseds: [],
      },
    );

    expect(doesReleaseHaveNoEarnings(release)).toBe(true);
  });
});

const createReleaseWithValue = ({
  id,
  title,
  userId,
  releaseSplit,
  trackSplits,
  releaseSplitAddress,
  releasePurchase,
  releaseCollaborators,
}: {
  id: string;
  title: string;
  releaseCollaborators: DashboardRelease["release_collaborators"];
  userId: Address;
  releaseSplitAddress?: Address;
  releasePurchase: {
    total_value_received_by_artist: number;
    total_purchased: number;
  };
  releaseSplit?: SplitConfig;
  trackSplits: {
    [splitAddress: string]: {
      total_value_received_by_artist: number;
      total_purchased: number;
      split?: SplitConfig;
      collaborators: DashboardRelease["tracks"][0]["track"]["collaborators"];
    };
  };
}) => {
  const tracks: DashboardRelease["tracks"] = [];
  let i = 0;
  for (const splitAddress in trackSplits) {
    const id = `A${i++}`;
    tracks.push(
      createTrack({
        id,
        title,
        userId,
        cr_token: {
          token_id: i.toString(),
          total_purchased: trackSplits[splitAddress].total_purchased,
          total_value_received_by_artist:
            trackSplits[splitAddress].total_value_received_by_artist,
          cr_token_purchaseds: [],
        },
        collaborators: trackSplits[splitAddress].collaborators,
        splits:
          splitAddress === "-1"
            ? undefined
            : {
                split: trackSplits[splitAddress].split,
                split_address: splitAddress,
              },
      }),
    );
  }

  return createDashboardRelease(
    { id, title, userId },
    tracks,
    releaseCollaborators,
    releaseSplit && releaseSplitAddress
      ? {
          split: releaseSplit,
          split_address: releaseSplitAddress,
        }
      : undefined,
    {
      album_id: "5",
      total_purchased: releasePurchase.total_purchased,
      total_value_received_by_artist:
        releasePurchase.total_value_received_by_artist,
      cr_album_purchaseds: [],
    },
  );
};

const FAUX_SPLIT: SplitConfig = {
  recipients: [],
  allocations: [],
  totalAllocation: 100,
  distributionIncentive: 10,
};

describe("getSplitAddressesWithoutEarnings", () => {
  it("it should detect split addresses without earnings", () => {
    const release1 = createReleaseWithValue({
      title: "release1",
      id: "A",
      releaseCollaborators: [],
      userId: "0x1",
      releaseSplitAddress: "0xSplit1",
      releasePurchase: {
        total_value_received_by_artist: 30,
        total_purchased: 0,
      },
      releaseSplit: FAUX_SPLIT,
      trackSplits: {
        "0xSplit3": {
          total_value_received_by_artist: 0, // no earnings
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
        "0xSplit2": {
          total_value_received_by_artist: 30,
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
      },
    });
    const release2 = createReleaseWithValue({
      title: "release2",
      id: "B",
      releaseCollaborators: [],
      userId: "0x1",
      releaseSplitAddress: "0xSplit4",
      releasePurchase: {
        total_value_received_by_artist: 0, // no earnings
        total_purchased: 0,
      },
      releaseSplit: FAUX_SPLIT,
      trackSplits: {
        "0xSplit5": {
          total_value_received_by_artist: 0, // no earnings
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
        "0xSplit6": {
          total_value_received_by_artist: 30,
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
      },
    });

    const splitAddresses = getSplitAddressesWithoutEarnings(
      [release1, release2],
      "0x1",
    );
    expect(splitAddresses).toEqual(["0xSplit4", "0xSplit3", "0xSplit5"]);
  });

  it("it should handle case where track split and release split are same", () => {
    const release1 = createReleaseWithValue({
      title: "release1",
      id: "A",
      releaseCollaborators: [],
      userId: "0x1",
      releaseSplitAddress: "0xSplit1",
      releaseSplit: FAUX_SPLIT,
      releasePurchase: {
        total_value_received_by_artist: 30,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          total_value_received_by_artist: 0, // no earnings
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
      },
    });

    const splitAddresses = getSplitAddressesWithoutEarnings([release1], "0x1");
    expect(splitAddresses).toEqual([]);
  });

  it("it should handle single release case ", () => {
    const release1 = createReleaseWithValue({
      title: "release1",
      id: "A",
      releaseCollaborators: [],
      userId: "0x1",
      releaseSplit: FAUX_SPLIT,
      releaseSplitAddress: "0xSplit1",
      releasePurchase: {
        total_value_received_by_artist: 0,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          total_value_received_by_artist: 30, // has earnings
          total_purchased: 0,
          split: FAUX_SPLIT,
          collaborators: [],
        },
      },
    });

    // the single has earnings even though the cr_album has no earnings
    const splitAddresses = getSplitAddressesWithoutEarnings([release1], "0x1");
    expect(splitAddresses).toEqual([]);
  });
});

describe("calculateTotalSplitEarnings", () => {
  it("it should calculate total split earnings", () => {
    // split value = 50% of 100 = 50
    const release1 = createReleaseWithValue({
      title: "release1",
      id: "A",
      userId: "0x1",
      releaseCollaborators: [
        {
          id: "1",
          collaborator_id: "0x2",
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: "0x2",
            handle: "collaborator",
            name: "collaborator",
          },
        },
      ],
      releaseSplitAddress: "0xSplit1",
      releaseSplit: {
        recipients: ["0x1", "0x2"],
        allocations: [50, 50],
        totalAllocation: 100,
        distributionIncentive: 0,
      },
      releasePurchase: {
        total_value_received_by_artist: 0,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          total_value_received_by_artist: 100, // has earnings
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x2",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x2",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: {
            recipients: ["0x1", "0x2"],
            allocations: [50, 50],
            distributionIncentive: 0,
            totalAllocation: 100,
          },
        },
      },
    });

    // split value = 50% of 100 = 50
    const release2 = createReleaseWithValue({
      title: "release2",
      id: "B",
      userId: "0x2",
      releaseCollaborators: [
        {
          id: "1",
          collaborator_id: "0x1",
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: "0x1",
            handle: "collaborator",
            name: "collaborator",
          },
        },
      ],
      releaseSplitAddress: "0xSplit7",
      releaseSplit: {
        recipients: ["0x1", "0x2"],
        allocations: [50, 50],
        totalAllocation: 100,
        distributionIncentive: 0,
      },
      releasePurchase: {
        total_value_received_by_artist: 0,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          total_value_received_by_artist: 100, // has earnings in split
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x1",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x1",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: {
            recipients: ["0x1", "0x2"],
            allocations: [50, 50],
            distributionIncentive: 0,
            totalAllocation: 100,
          },
        },
      },
    });

    // earnings sent directly to creator (label at 100% allocation -- no split created)
    const release3 = createReleaseWithValue({
      title: "release2",
      id: "B",
      userId: "0x1",
      releaseCollaborators: [
        {
          id: "1",
          collaborator_id: "0x2",
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: "0x1",
            handle: "collaborator",
            name: "collaborator",
          },
        },
      ],
      releaseSplitAddress: undefined, // no split
      releaseSplit: undefined, // no split
      releasePurchase: {
        total_value_received_by_artist: 100,
        total_purchased: 0,
      },
      trackSplits: {
        "-1": {
          // not a split
          total_value_received_by_artist: 0, // no earnings
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x2",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x2",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: undefined,
        },
      },
    });

    const { totalNonSplitEarnings, totalSplitEarnings } =
      calculateTotalSplitEarnings([release1, release2, release3], "0x1");

    expect(totalNonSplitEarnings).toBe(100);
    expect(totalSplitEarnings).toBe(100);
  });

  it("should handle case where user has one track on other users release", () => {
    // a release from a different user
    // i.e. you are a collaborator on 1 track of a multi-track release by someone else
    const release1 = createReleaseWithValue({
      title: "release2",
      id: "B",
      userId: "0x2",
      releaseCollaborators: [
        {
          id: "1",
          collaborator_id: "0x1",
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: "0x1",
            handle: "collaborator",
            name: "collaborator",
          },
        },
      ],
      releaseSplitAddress: "0xSplit7",
      releaseSplit: {
        recipients: ["0x1", "0x2"],
        allocations: [25, 75],
        totalAllocation: 100,
        distributionIncentive: 0,
      },
      releasePurchase: {
        total_value_received_by_artist: 100,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          // user 0x1 is a part of this track split at 50% allocation
          total_value_received_by_artist: 100,
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x1",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x1",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: {
            recipients: ["0x1", "0x2"],
            allocations: [50, 50],
            distributionIncentive: 0,
            totalAllocation: 100,
          },
        },
        "0xSplit2": {
          // user 0x1 is NOT a part of this track split
          total_value_received_by_artist: 100, // has earnings in split
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x5",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x5",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: {
            recipients: ["0x5", "0x2"],
            allocations: [50, 50],
            distributionIncentive: 0,
            totalAllocation: 100,
          },
        },
      },
    });
    const { totalNonSplitEarnings, totalSplitEarnings } =
      calculateTotalSplitEarnings([release1], "0x1");

    expect(totalNonSplitEarnings).toBe(0);

    // user 0x1 has 25% of the release-wide split = 25 and 50% of 1 track split = 50 (skipping other track)
    expect(totalSplitEarnings).toBe(75);
  });
});

describe("geValueReceived", () => {
  it("should properly handle case where track and album has purchases", () => {
    const releaseWithAlbumAndTrackPurchase = createReleaseWithValue({
      title: "release2",
      id: "B",
      userId: "0x2",
      releaseCollaborators: [
        {
          id: "1",
          collaborator_id: "0x1",
          type: Collaborator_Types_Enum.Artist,
          user: {
            id: "0x1",
            handle: "collaborator",
            name: "collaborator",
          },
        },
      ],
      releaseSplitAddress: "0xSplit7",
      releaseSplit: {
        recipients: ["0x1", "0x2"],
        allocations: [25, 75],
        totalAllocation: 100,
        distributionIncentive: 0,
      },
      releasePurchase: {
        total_value_received_by_artist: 100,
        total_purchased: 0,
      },
      trackSplits: {
        "0xSplit1": {
          total_value_received_by_artist: 100,
          total_purchased: 0,
          collaborators: [
            {
              id: "1",
              collaborator_id: "0x1",
              type: Collaborator_Types_Enum.Artist,
              user: {
                id: "0x1",
                handle: "collaborator",
                name: "collaborator",
              },
            },
          ],
          split: {
            recipients: ["0x1", "0x2"],
            allocations: [50, 50],
            distributionIncentive: 0,
            totalAllocation: 100,
          },
        },
      },
    });

    const value = getValueReceived(releaseWithAlbumAndTrackPurchase);
    expect(value).toBe(100 + 100);
  });
});
