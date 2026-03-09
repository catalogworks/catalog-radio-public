// Components
import { Separator } from "@/components/ui/Separator";
import { Heading } from "@/components/ui/Typography";
import { Supporters } from "./Supporters";
import { SupporterAvatarSkeleton } from "./SupporterAvatarSkeleton";
import { Suspense } from "react";

// Types
import type { RecordPageRecord } from "@/types/selectors";

export const SupportersContainer = (props: RecordPageRecord) => {
  return (
    <section className="flex flex-col gap-2">
      <Heading variant="textEmphasis">Supporters</Heading>
      <Separator />
      <div className="mt-2 grid w-full grid-cols-9 gap-2 sm:grid-cols-11">
        <Suspense fallback={<SupporterAvatarSkeleton />}>
          <Supporters {...props} />
        </Suspense>
      </div>
    </section>
  );
};
