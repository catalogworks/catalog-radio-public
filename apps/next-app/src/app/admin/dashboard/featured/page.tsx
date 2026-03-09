// Components
import { Spinner } from "@/components/ui/Spinner";
import { Suspense } from "react";
import { FeaturedItemForm } from "./FeaturedItemForm";
import { FeaturedItems } from "./FeaturedItems";

export default function FeaturedPage() {
  return (
    <section className="flex flex-col gap-4">
      <FeaturedItemForm />
      <Suspense fallback={<Spinner />}>
        <FeaturedItems />
      </Suspense>
    </section>
  );
}
