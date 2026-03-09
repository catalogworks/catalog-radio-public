// Components
import { buttonVariants } from "@/components/ui/Button";
import Image from "next/image";
import { CustomError } from "@/components/CustomError";
import { AvatarUploadPrompt } from "./AvatarUploadPrompt";

// Utils
import { cn } from "@/utils/tailwind";

// Hooks
import { useState } from "react";

type AvatarInputProps = {
  avatarSrc: string | null;
  userId: string;
  name: string;
  showGradient?: boolean;
  isUploading: boolean;
  uploadError: string | null;
  handleClick: () => void;
  handleDrop: (e: React.DragEvent<HTMLButtonElement>) => void;
};

export const AvatarInput = ({
  avatarSrc,
  userId,
  name,
  showGradient = false,
  isUploading,
  uploadError,
  handleClick,
  handleDrop,
}: AvatarInputProps) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDropWithState = (e: React.DragEvent<HTMLButtonElement>) => {
    setIsDraggingOver(false);
    handleDrop(e);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <button
        type="button"
        onClick={handleClick}
        onDrop={handleDropWithState}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "group relative flex h-50 w-50 cursor-pointer flex-col items-center justify-center gap-3 rounded-full border border-border transition-all duration-150",
          {
            "border-border/50": !avatarSrc && !isDraggingOver,
            "border-primary": isDraggingOver && !isUploading,
            "opacity-50": isUploading,
            "hover:border-primary": !isUploading,
          },
        )}
      >
        <AvatarUploadPrompt
          userId={userId}
          name={name}
          avatarSrc={avatarSrc}
          isUploading={isUploading}
          showGradient={showGradient}
        />
        {(!!avatarSrc || showGradient) && (
          <div
            className={cn(
              buttonVariants({ variant: "iconCircle" }),
              "absolute bottom-0 right-0 z-10 -translate-x-4 -translate-y-4",
            )}
          >
            <Image
              alt="Add a profile picture"
              src="/assets/icons/misc/add.svg"
              width={12}
              height={12}
              className="select-none"
              draggable="false"
            />
          </div>
        )}
      </button>
      {uploadError && <CustomError error={uploadError} />}
    </div>
  );
};
