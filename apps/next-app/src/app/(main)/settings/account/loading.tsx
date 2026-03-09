import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { CheckboxSkeleton } from "@/components/skeletons/forms/CheckboxSkeleton";

const AccountSettingsSkeleton = () => (
  <div className="flex flex-col gap-y-6">
    <div className="flex flex-col gap-3">
      <div className="mt-[6px] flex flex-col gap-[6px]">
        <Label>Email</Label>
        <Skeleton className="mt-2 h-12" />
      </div>
      <div className="ml-1 flex flex-col gap-1">
        <CheckboxSkeleton text="Email me when artists/labels I follow release new music" />
      </div>
    </div>
    <Button disabled>Save</Button>
  </div>
);

export default AccountSettingsSkeleton;
