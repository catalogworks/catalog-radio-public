import { BuyableRecord, PlayableTrack } from "@/types/selectors";
import { getReleasePrice } from "./release";
import { getCosignPriceUsd } from "../api/ethPriceUsd";
import { flattenPlayableTrack } from "./track";
import { formatUsd } from "../strings";

export const getRecordPrice = async (record: BuyableRecord) =>
  record.track ? getTrackPrice(record.track) : getReleasePrice(record.release);

export const getTrackPrice = async (track: PlayableTrack) => {
  const { cosignsEnabled } = flattenPlayableTrack(track);
  const price = cosignsEnabled ? await getCosignPriceUsd() : track.price;
  return { price, formattedPrice: formatUsd(price, true) };
};
