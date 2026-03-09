// Components
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/Pagination";
import { PaginationItems } from "./PaginationItems";

type PaginationSectionProps = {
  releasesPerPage: number;
  numberOfReleases: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
};

export const PaginationSection = ({
  releasesPerPage,
  numberOfReleases,
  currentPage,
  setCurrentPage,
}: PaginationSectionProps) => {
  const numberOfPages = Math.ceil(numberOfReleases / releasesPerPage);

  const handlePrevClick = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextClick = () => {
    if (currentPage < numberOfPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <Pagination className="mb-16 py-4 text-accent-foreground">
      <PaginationContent className="gap-0">
        <PaginationItem>
          {currentPage > 1 && (
            <PaginationPrevious
              onClick={handlePrevClick}
              className="cursor-pointer gap-0 pl-0"
            />
          )}
        </PaginationItem>
        <PaginationItems
          numberOfPages={numberOfPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
        <PaginationItem>
          {currentPage < numberOfPages && (
            <PaginationNext
              onClick={handleNextClick}
              className="cursor-pointer gap-0 pr-0"
            />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
