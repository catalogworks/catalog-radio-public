import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

const SettingsSkeleton = () => (
  <div className="flex w-full flex-col gap-6 px-6 sm:w-[450px] sm:px-0">
    <div>
      <Label>Display name</Label>
      <Skeleton className="mt-2 h-12" />
    </div>
    <div>
      <Label>Username</Label>
      <Skeleton className="mt-2 h-12" />
    </div>
    <Button disabled>Save</Button>
  </div>
);

export default SettingsSkeleton;
