// Components
import {
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/DropdownMenu";

// Hooks
import { useState } from "react";
import type { DownloadFormatValue } from "@/types/download";

// Constants
import { DownloadFormatsMap } from "@/constants/download";

export type DownloadMenuProps = {
  download: (format: DownloadFormatValue) => void;
};

export const DownloadMenu = ({ download }: DownloadMenuProps) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async (input: DownloadFormatValue) => {
    setIsDownloading(true);
    try {
      download(input);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <DropdownMenuContent align="end">
      {DownloadFormatsMap.map(({ value, label }) => (
        <DropdownMenuItem
          key={value}
          onClick={() => handleDownload(value)}
          className="min-w-40 max-w-48 items-center justify-end py-2 text-sm text-[var(--palette-foreground)] focus:text-[var(--palette-foreground)]"
          disabled={isDownloading}
        >
          {label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  );
};
