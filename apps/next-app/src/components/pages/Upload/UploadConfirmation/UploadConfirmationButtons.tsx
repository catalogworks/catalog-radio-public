// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { useRouter } from "next/navigation";

// Types
import type { Releases } from "@/gql/types/__generated__/hasura/graphql";

type UploadConfirmationButtonsProps = {
  release: Releases;
  releaseHref: string;
};

export const UploadConfirmationButtons = ({
  releaseHref,
}: UploadConfirmationButtonsProps) => {
  const router = useRouter();

  const handleDashboardClick = () => {
    router.push("/dashboard");
  };

  const handleViewReleaseClick = () => {
    router.push(releaseHref);
  };

  return (
    <div className="flex gap-3">
      <Button onClick={handleDashboardClick} type="button" variant="outline">
        Go to dashboard
      </Button>
      <Button onClick={handleViewReleaseClick} type="button" variant="default">
        View release
      </Button>
    </div>
  );
};
