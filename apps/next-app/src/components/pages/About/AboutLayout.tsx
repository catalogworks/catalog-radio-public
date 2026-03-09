// Components
import { Footer } from "@/app/(main)/(home)/_layout/Footer/Footer";
import { JsonLd } from "@/components/JsonLd";

// Utils
import { getAboutJsonLd } from "@/utils/json-ld/about";

export const AboutLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <JsonLd data={getAboutJsonLd()} />
    <main className="relative mx-auto bg-[#181818] xl:max-w-full">
      {children}
    </main>
    <Footer aboutPage />
  </>
);
