// Hooks
import { useState } from "react";

type UseViewMoreProps = {
  text: string;
  maxChars?: number;
  maxLines?: number;
};

export const useViewMore = ({
  text,
  maxChars = 148,
  maxLines = 2,
}: UseViewMoreProps) => {
  const [viewingMore, setViewingMore] = useState(false);

  const toggleViewingMore = () => setViewingMore(!viewingMore);

  const numLines = text.split("\n").length;
  const showViewMoreButton = text.length > maxChars || numLines > maxLines;

  return { showViewMoreButton, viewingMore, toggleViewingMore };
};
