// Components
import { Button } from "../ui/Button";

type ViewMoreButtonProps = {
  viewingMore: boolean;
  onClick: () => void;
};

export const ViewMoreButton = ({
  viewingMore,
  onClick,
}: ViewMoreButtonProps) => {
  return (
    <Button variant="textSecondary" className="self-start" onClick={onClick}>
      view {viewingMore ? "less" : "more"}
    </Button>
  );
};
