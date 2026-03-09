// Components
import { HomeLayout } from "@/components/pages/Home/HomeLayout";

const ExploreLayout = ({ children }: { children: React.ReactNode }) => (
  <HomeLayout>{children}</HomeLayout>
);

export default ExploreLayout;
