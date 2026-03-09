// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

const LabeledSkeleton = ({
  label,
  width = "w-full",
}: {
  width?: string;
  label: string;
}) => (
  <div className="flex w-full flex-col gap-2">
    <Label>{label}</Label>
    <Skeleton className={`${width} h-12`} />
  </div>
);

const ButtonsSkeleton = () => (
  <div className="flex w-full justify-between gap-4">
    <Button type="button" variant="secondary" disabled>
      Preview
    </Button>
    <Button disabled>Save</Button>
  </div>
);

const SplitInfoSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Heading variant="h5" className="font-sans text-base font-semibold">
      Add splits
    </Heading>
    <div className="flex items-center gap-1">
      <Text className="text-accent-foreground">
        Automatically share earnings with others
      </Text>
    </div>
  </div>
);

export const ReleaseFormSkeleton = ({ isLabel }: { isLabel: boolean }) => (
  <div className="flex w-[442px] flex-col">
    <div className="flex h-full w-full flex-col">
      <div className="flex flex-col gap-8">
        <LabeledSkeleton label="Title" />
        <LabeledSkeleton label={isLabel ? "Artist(s)" : "Additional Artists"} />
        <div className="flex gap-6">
          <LabeledSkeleton label="Release type" />
          <LabeledSkeleton label="Price" />
        </div>
        <LabeledSkeleton label="Genre" />
        <LabeledSkeleton label="Label" />
        <div className="flex flex-col gap-2">
          <Label>Description</Label>
          <Skeleton className="h-35" />
        </div>
        <LabeledSkeleton label="Tags" />
        <LabeledSkeleton label="Visibility" width="w-52" />
        <SplitInfoSkeleton />
        <ButtonsSkeleton />
      </div>
    </div>
  </div>
);
