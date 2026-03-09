// Components
import { BuyButton } from "./BuyButton";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { getRecordPrice } from "@/utils/selectors/price";
import { getIsPreviewRoute } from "@/utils/path";
import { headers } from "next/headers";

// Types
import type { RecordPageRecord } from "@/types/selectors";
import type { Address } from "viem";
import { ShareDialog } from "../../Share/ShareDialog";

export const BuyShareButtons = async (
  props: RecordPageRecord & {
    recentSupporter?: Address;
    isPrivateOrScheduled: boolean;
  },
) => {
  const reqHeaders = await headers();
  const isPreviewRoute = getIsPreviewRoute(reqHeaders);

  const purchasesDisabled =
    flattenPlayableRecord(props).purchasesDisabled ||
    props.isPrivateOrScheduled;
  const { formattedPrice } = await getRecordPrice(props);

  return (
    <section className="flex gap-3">
      <BuyButton
        record={props}
        formattedPrice={formattedPrice}
        purchasesDisabled={purchasesDisabled}
        isPreviewRoute={isPreviewRoute}
      />
      <ShareDialog {...props} disabled={isPreviewRoute} />
    </section>
  );
};
