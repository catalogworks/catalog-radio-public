// Components
import { AboutLayout } from "@/components/pages/About/AboutLayout";

// Constants

const HomeBaseLayout = ({ children }: { children: React.ReactNode }) => {
  return <AboutLayout>{children}</AboutLayout>;
};

export default HomeBaseLayout;
