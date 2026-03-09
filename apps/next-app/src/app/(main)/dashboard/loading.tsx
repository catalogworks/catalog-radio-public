// Components
import { Heading } from "@/components/ui/Typography";
import { DashboardLoadingSkeleton } from "./LoadingSkeletons";

const DashboardLoading = () => (
  <>
    <Heading variant="h2" as="h1" className="text-4xl font-medium">
      Dashboard
    </Heading>
    <DashboardLoadingSkeleton />
  </>
);

export default DashboardLoading;
