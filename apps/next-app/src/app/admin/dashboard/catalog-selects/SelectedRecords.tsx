// Components
import { SelectedRecord } from "./SelectedRecord";
import { CustomError } from "@/components/CustomError";

// Utils
import { getAllCatalogSelects } from "@/utils/api/admin";
import { createQueue } from "@/utils/musicPlayer";

// Constants
import { ADMIN_CATALOG_SELECTS_PAGE } from "@/constants/mixpanel";

// Types
import type { QueueableItem } from "@/types/selectors";

export const SelectedRecords = async () => {
  try {
    const selects = await getAllCatalogSelects();
    const queue = createQueue(
      selects
        ?.map((record) => record.track || record.release)
        .filter(Boolean) as QueueableItem[],
    );

    return (
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {selects.map((s, i) => (
          <SelectedRecord
            key={s.id}
            record={s}
            queue={queue}
            showAdminButtons={true}
            page={ADMIN_CATALOG_SELECTS_PAGE}
            index={i}
          />
        ))}
      </div>
    );
  } catch (error) {
    return <CustomError error="Error fetching catalog selects" />;
  }
};
