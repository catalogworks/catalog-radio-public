"use client";

// Components
import { PaginationEllipsis, PaginationItem } from "@/components/ui/Pagination";
import { PaginationButton } from "./PaginationButtons";

// Hooks
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";

type PaginationItemsProps = {
  numberOfPages: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
};

export const PaginationItems = ({
  numberOfPages,
  currentPage,
  setCurrentPage,
}: PaginationItemsProps) => {
  const isMobile = useIsMobileDevice();
  const maxPageBlocks = isMobile ? 3 : 5;
  let startPage = currentPage - (currentPage % maxPageBlocks) + 1;
  if (currentPage % maxPageBlocks === 0) {
    startPage = currentPage - (maxPageBlocks - 1);
  }

  // Determine if we should show the starting ellipsis and the first page
  const showStartEllipsis = startPage > maxPageBlocks;
  // Determine if we should show the ending ellipsis and the last page
  const pagesRemaining = numberOfPages - (startPage + maxPageBlocks - 1);
  // Show the ending ellipsis only if there are more than maxPageBlocks pages remaining after the current block
  const showEndEllipsis = pagesRemaining + maxPageBlocks > maxPageBlocks;

  const items = [];
  // Include the first page and starting ellipsis if applicable
  if (showStartEllipsis) {
    items.push(
      <PaginationItem key="page-1">
        <PaginationButton onClick={() => setCurrentPage(1)}>1</PaginationButton>
      </PaginationItem>,
    );
    items.push(
      <PaginationItem key="start-ellipsis">
        <PaginationEllipsis />
      </PaginationItem>,
    );
  }

  // Generate the page number items
  for (let i = 0; i < maxPageBlocks; i++) {
    const pageNumber = startPage + i;
    if (pageNumber > numberOfPages) break;
    const isActive = pageNumber === currentPage;
    items.push(
      <PaginationItem key={pageNumber}>
        <PaginationButton
          onClick={() => setCurrentPage(pageNumber)}
          isActive={isActive}
        >
          {pageNumber}
        </PaginationButton>
      </PaginationItem>,
    );
  }

  // Include the ending ellipsis and last page if applicable
  if (showEndEllipsis) {
    items.push(
      <PaginationItem key="end-ellipsis">
        <PaginationEllipsis />
      </PaginationItem>,
    );
  }

  // Always include the last page if it's not already in the current block
  if (startPage + maxPageBlocks - 1 < numberOfPages) {
    items.push(
      <PaginationItem key={numberOfPages}>
        <PaginationButton onClick={() => setCurrentPage(numberOfPages)}>
          {numberOfPages}
        </PaginationButton>
      </PaginationItem>,
    );
  }

  return items;
};
