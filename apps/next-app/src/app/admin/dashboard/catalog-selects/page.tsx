// Components
import { Spinner } from "@/components/ui/Spinner";
import { Suspense } from "react";
import { SelectedRecords } from "./SelectedRecords";
import { AddRecordForm } from "./AddRecordForm";

const CatalogSelectsPage = () => {
  return (
    <section className="flex flex-col gap-4">
      <AddRecordForm />
      <Suspense fallback={<Spinner />}>
        <SelectedRecords />
      </Suspense>
    </section>
  );
};

export default CatalogSelectsPage;
