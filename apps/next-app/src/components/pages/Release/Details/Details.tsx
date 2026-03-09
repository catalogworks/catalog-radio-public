// Components
import { BuyShareButtons } from "./BuyShareButtons/BuyShareButtons";
import { MobileDetails } from "./MobileDetails";
import { Description } from "./Description";
import { SupportersContainer } from "./Supporters/SupportersContainer";
import { Tags } from "./Tags";

// Utils
import { getRecordDescription, getRecordTags } from "@/utils/selectors/record";
import { getRecordSupporterIds } from "@/utils/supporters";
import { getIsPreviewRoute } from "@/utils/path";
import { headers } from "next/headers";

// Types
import type { RecordPageRecord } from "@/types/selectors";
import type { Address } from "viem";

export const Details = async (
  props: RecordPageRecord & {
    isPrivateOrScheduled: boolean;
    recentSupporter?: Address;
  },
) => {
  const isPreviewRoute = getIsPreviewRoute(await headers());

  const tags = getRecordTags(props);
  const { description } = getRecordDescription(props);

  const supporterIds = isPreviewRoute ? [] : getRecordSupporterIds(props);

  if (props.recentSupporter) {
    supporterIds.push(props.recentSupporter);
  }

  const showSupporters = !!supporterIds.length && !isPreviewRoute;

  return (
    <section className="flex max-w-[446px] flex-grow flex-col gap-9 2xs:min-w-[446px]">
      <div className="hidden 2xs:inline">
        <BuyShareButtons {...props} />
      </div>
      {!!tags.length && (
        <div className="order-first flex 2xs:order-last">
          <Tags tags={tags} />
        </div>
      )}
      <div className="flex flex-col gap-9">
        {description && <Description description={description} />}
        {showSupporters && <SupportersContainer {...props} />}
      </div>
      <MobileDetails {...props} />
    </section>
  );
};
