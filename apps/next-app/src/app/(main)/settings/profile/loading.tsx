// Components
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import Image from "next/image";

// Utils
import { formatLinkType } from "@/utils/links";
import { getIconForLinkType } from "@/utils/links";

// Types
import { ProfileLink } from "@/types/users";

const LinkInputSkeleton = ({ type }: { type: ProfileLink }) => {
  const iconSrc = getIconForLinkType(type);
  const formattedType = formatLinkType(type);
  return (
    <div className="flex items-center gap-4 sm:gap-2">
      <Label className="flex h-12 items-center gap-2 sm:min-w-[130px]">
        <Image src={iconSrc} width={24} height={24} alt={type} />
        <span className="hidden sm:block">{formattedType}</span>
      </Label>
      <Skeleton className="h-12 w-full" />
    </div>
  );
};

const ProfileSettingsSkeleton = () => (
  <div className="flex flex-col gap-y-6">
    <div>
      <Label>Display name</Label>
      <Skeleton className="mt-2 h-12" />
    </div>
    <div>
      <Label>Username</Label>
      <Skeleton className="mt-2 h-12" />
    </div>
    <div>
      <Label>Bio</Label>
      <Skeleton className="mt-2 h-[148px]" />
    </div>
    <div className="flex flex-col gap-y-3">
      <Label className="pt-2">Links</Label>
      {Object.values(ProfileLink).map((type) => (
        <LinkInputSkeleton key={type} type={type} />
      ))}
    </div>
    <Button disabled>Save</Button>
  </div>
);

export default ProfileSettingsSkeleton;
