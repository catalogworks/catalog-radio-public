// Components
import { HomeLayout } from "@/components/pages/Home/HomeLayout";

const HomeBaseLayout = ({ children }: { children: React.ReactNode }) => (
  <HomeLayout>{children}</HomeLayout>
);

export default HomeBaseLayout;
