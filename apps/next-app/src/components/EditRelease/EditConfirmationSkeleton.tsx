import { Spinner } from "@/components/ui/Spinner";

export const EditConfirmationSkeleton = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <Spinner />
    </div>
  );
};
