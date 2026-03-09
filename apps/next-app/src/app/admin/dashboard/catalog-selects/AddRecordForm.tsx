"use client";

// Components
import { Button } from "@/components/ui/Button";
import { Form } from "@/components/ui/Form";
import { RecordUrlInput } from "./RecordUrlInput";

// Hooks
import { useFetchRecordIdByUrl } from "@/hooks/useFetchRecordIdByUrl";
import { useUser } from "@/store/UserContext";
import { useForm } from "react-hook-form";
import { useState } from "react";

// Utils
import { zodResolver } from "@hookform/resolvers/zod";
import { addSelectedRecord } from "@/utils/admin";
import { toast } from "sonner";

// Types
import {
  CATALOG_SELECTS_FORM_SCHEMA,
  type CatalogSelectsFormValues,
} from "@/constants/forms/admin";

export const AddRecordForm = () => {
  const [addingSelectedRecord, setAddingSelectedRecord] = useState(false);

  const form = useForm<CatalogSelectsFormValues>({
    resolver: zodResolver(CATALOG_SELECTS_FORM_SCHEMA),
    defaultValues: { url: "" },
  });
  const { control, handleSubmit, reset, watch } = form;
  const url = watch("url");

  const { trackId, releaseId, invalidUrl, foundRecord, fetchingRecord } =
    useFetchRecordIdByUrl(url);

  const { jwt, userId, userIsLoading, userError } = useUser();

  const submitDisabled =
    userIsLoading ||
    !!userError ||
    invalidUrl ||
    addingSelectedRecord ||
    fetchingRecord;

  const onSubmit = async () => {
    setAddingSelectedRecord(true);

    try {
      if (!userId || !jwt) throw new Error("Login to add to Catalog Selects");

      if (!releaseId && !trackId)
        throw new Error("No record found at this URL");

      const { recordTitle, creatorName } = await addSelectedRecord({
        releaseId,
        trackId,
        userId,
        jwt,
      });

      reset();
      toast.success(
        `Added ${recordTitle} by ${creatorName} to Catalog Selects`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setAddingSelectedRecord(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex items-start gap-4"
      >
        <RecordUrlInput
          control={control}
          name="url"
          disabled={addingSelectedRecord}
          loadingItem={fetchingRecord}
          invalidUrl={!!url && !foundRecord}
          foundItem={foundRecord}
        />
        <Button type="submit" disabled={submitDisabled} className="w-fit p-3">
          Add record
        </Button>
      </form>
    </Form>
  );
};
