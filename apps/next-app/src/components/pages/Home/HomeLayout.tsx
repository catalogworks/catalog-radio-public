// Components
import { Navigation } from "@/app/(main)/(home)/_layout/Navigation/Navigation";
import { Footer } from "@/app/(main)/(home)/_layout/Footer/Footer";

export const HomeLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <main className="mb-0 flex w-full flex-col justify-center pt-0 text-foreground">
      <Navigation />
      <div className="mx-auto flex w-full min-w-0 max-w-[1720px] flex-col px-0 py-4 sm:px-8 lg:px-15">
        {children}
      </div>
    </main>
    <Footer />
  </>
);
