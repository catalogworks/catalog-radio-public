import { useState, useCallback } from "react";

type StatusType = {
  status: "success" | "error" | "idle";
  copiedText: string;
};

export const useCopyToClipboard = () => {
  const [copyStatus, setCopyStatus] = useState<StatusType>({
    status: "idle",
    copiedText: "",
  });

  const copyText = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus({ status: "success", copiedText: text });
    } catch (err) {
      setCopyStatus({ status: "error", copiedText: "" });
      console.error("Failed to copy text to clipboard:", err);
    }
  }, []);

  const { status } = copyStatus;

  return { copyText, status, setCopyStatus };
};
