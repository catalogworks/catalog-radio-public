// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { ReleaseFormSkeleton } from "./ReleaseFormSkeleton";

// Utils
import { cookies, headers } from "next/headers";
import { getRequestCookie } from "@/utils/api/session";

const ArtworkSkeleton = () => (
  <Skeleton className="aspect-square w-full rounded-xl" />
);

const ReleaseNameSkeleton = () => <Skeleton className="h-7 w-32" />;

const TrackItemSkeleton = ({ order }: { order: number }) => (
  <div className="flex px-4 py-3">
    <div className="flex items-center gap-3">
      <div className="flex w-full min-w-6 max-w-6 justify-center">
        <Text className="text-muted-foreground">{order}</Text>
      </div>
      <div>
        <Skeleton className="mb-1 h-5 w-32" />
        <Skeleton className="h-5 w-24" />
      </div>
    </div>
    <Image
      src="/assets/icons/misc/three-dots-menu.svg"
      alt="Edit track"
      width={16}
      height={16}
      className="ml-auto select-none"
    />
  </div>
);

const ArtistAndTypeSkeleton = () => (
  <Heading as="h1" variant="h5" className="text-xl text-muted-foreground">
    <div className="flex">
      <Skeleton className="my-auto h-5 w-16" />
      {"\u00A0\u00A0•\u00A0\u00A0"}
      <Skeleton className="my-auto h-5 w-12" />
      {"\u00A0\u00A0•\u00A0\u00A0"}
      <Skeleton className="my-auto h-5 w-24" />
    </div>
  </Heading>
);

export const UploadPageSkeleton = async () => {
  const requesHeaders = await headers();
  const session = await getRequestCookie(await cookies());
  const pathname = requesHeaders.get("x-pathname");
  const isEdit = pathname?.includes("/edit");
  const isLabel = session?.isLabel;
  return (
    <div className="flex gap-[150px]">
      <div className="flex w-[442px] flex-col">
        <ArtworkSkeleton />
        <div className="flex flex-col py-5">
          <ReleaseNameSkeleton />
          <ArtistAndTypeSkeleton />
        </div>
        {isEdit && (
          <div className="mb-[20px] flex flex-col gap-2">
            <TrackItemSkeleton order={1} />
            <TrackItemSkeleton order={2} />
          </div>
        )}
        <Button type="button" variant="secondary" disabled>
          Add tracks +
        </Button>
        {!isEdit && <Skeleton className="mt-5 h-30 w-full" />}
      </div>
      <ReleaseFormSkeleton isLabel={isLabel || false} />
    </div>
  );
};
