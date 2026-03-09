// Components
import { Heading, textVariants } from "@/components/ui/Typography";
import { CollectionContainer } from "./CollectionContainer";
import { RecordSkeleton } from "./RecordSkeleton";

export const CollectionSkeleton = () => (
  <section className="flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <Heading
        variant="h5"
        as="h3"
        className={textVariants({ variant: "smallHeading" })}
      >
        Collection
      </Heading>
    </div>
    <CollectionContainer>
      {new Array(5).fill(0).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fine here
        <RecordSkeleton key={`collected-record-skeleton-${i}`} />
      ))}
    </CollectionContainer>
  </section>
);
