// Components
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import { Avatar } from "@/components/Avatar/Avatar";

// Utils
import { cn } from "@/utils/tailwind";

// Constants
import { MAX_AVATAR_FILE_SIZE } from "@/constants/forms/minMax";

interface AvatarUploadPromptProps {
  avatarSrc: string | null;
  showGradient: boolean;
  userId: string;
  isUploading: boolean;
  name: string;
  optionalText?: string;
}

export const AvatarUploadPrompt = (props: AvatarUploadPromptProps) => {
  const { avatarSrc, showGradient, isUploading, userId, name } = props;
  return avatarSrc || showGradient ? (
    <Avatar
      userId={userId}
      username={name}
      src={avatarSrc}
      size="xxxl"
      className={cn("h-full w-full", isUploading && "animate-pulse")}
    />
  ) : (
    <>
      <Image
        alt="Upload profile picture"
        src="/assets/icons/misc/upload.svg"
        width={24}
        height={24}
        className="brightness-50 transition-all duration-150 group-hover:brightness-75"
      />
      <Text
        variant="caption"
        className="text-center transition-all duration-150 group-hover:text-primary-hover"
      >
        {props.optionalText && (
          <div>
            <Text
              variant="caption"
              className="text-center transition-all duration-150 group-hover:text-primary-hover"
            >
              {props.optionalText}
            </Text>
          </div>
        )}
        {MAX_AVATAR_FILE_SIZE}MB max (.png, .jpg)
      </Text>
    </>
  );
};
