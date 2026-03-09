// Utils
import { filter } from "@catalogworks/search-utils/filter";
import { getChainIdForEnv } from "@/utils/chains";

// Constants
import { RELEASE_TYPE } from "./release";
import { IS_PROD_ENV } from "./env";

export const MAX_HITS_ALL_TAB = 3;
export const MAX_HITS = 10;

export const creatorFilter = filter()
  .for("users")
  .where("is_dev")
  .equals(!IS_PROD_ENV) // filter out dev creators from prod searches
  .and((f) =>
    f
      .where("isArtist")
      .equals(true)
      .or((f) => f.where("is_label").equals(true)),
  )
  .build();

export const listenerFilter = filter()
  .for("users")
  .where("is_dev")
  .equals(!IS_PROD_ENV) // filter out dev listeners from prod searches
  .and((f) =>
    f
      .where("isArtist")
      .equals(false)
      .and((f) => f.where("is_label").equals(false)),
  )
  .build();

export const releaseFilter = filter()
  .for("releases")
  .where("chain_id")
  .equals(getChainIdForEnv())
  .and((f) =>
    f
      .where("is_hidden_by_artist")
      .equals(false)
      .and((f) =>
        f
          .where("release_date_timestamp")
          .lessThan(`${Math.floor(new Date().getTime() / 1000)}`),
      ),
  )
  .build();

export const trackFilter = filter()
  .for("tracks")
  .where("private")
  .equals(false)
  .and((f) => f.where("releases.type").notEquals(RELEASE_TYPE.SINGLE)) // singles show up in releases search
  .and((f) =>
    f
      .where("chain_id")
      .equals(getChainIdForEnv())
      .or((f) => f.where("chain_id").isNull())
      .and((f) =>
        f
          .where("release_date_timestamp")
          .lessThan(`${Math.floor(new Date().getTime() / 1000)}`),
      ),
  )
  .build();

const countField = IS_PROD_ENV
  ? "releases_total_count_public_prod"
  : "releases_total_count_public_dev";

export const tagFilter = filter()
  .for("tags")
  .where(countField)
  .greaterThan(0)
  .build();
