// Types
type Auction = { status: string; seller?: string | null };

export type LegacyTrackTokenWithAuction = {
  currentV2Auction?: Auction[] | null;
  currentV3Auction?: Auction[] | null;
};

export const getCurrentAuction = (token: LegacyTrackTokenWithAuction) => {
  if (!token) return undefined;
  if (token.currentV2Auction) {
    return token.currentV2Auction[0]?.status
      ? token.currentV2Auction[0]
      : undefined;
  }
  if (token.currentV3Auction) {
    return token.currentV3Auction[0]?.status
      ? token.currentV3Auction[0]
      : undefined;
  }
};
