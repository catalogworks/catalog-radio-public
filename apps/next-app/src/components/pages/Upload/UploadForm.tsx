"use client";

// Components
import { ArtworkDropzone } from "./media/UploadArtwork/ArtworkDropzone";
import { ProgressDisplay } from "./media/UploadAudio/ProgressDisplay";
import { BackButton } from "@/components/Navigation/BackButton";
import { UploadAudio } from "./media/UploadAudio/UploadAudio";
import { ReleaseName } from "./media/ReleaseName";
import { ReleaseForm } from "./form/ReleaseForm";
import { TrackForm } from "./form/TrackForm";
import { EmailCollectionCredenza } from "./EmailCollectionCredenza";
import { DesktopOnlyMsg } from "./DesktopOnlyMsg";

// Actions
import { uploadRelease } from "@/actions/upload";
import { saveDraftRelease } from "@/actions/drafts";

// Hooks
import { useUploadSignatures } from "@/hooks/useUploadSignatures";
import { useDetectReleaseType } from "@/hooks/useDetectReleaseType";
import { useIsMobileDevice } from "@/hooks/useIsMobileDevice";
import { FormProvider, useForm } from "react-hook-form";
import { useEffect, useMemo, useState, useRef } from "react";
import { usePageName } from "@/hooks/usePageName";
import { useUser } from "@/store/UserContext";
import { useRouter } from "next/navigation";

// Constants
import {
  createSingleTrackUploadFormSchema,
  createUploadFormSchema,
  type UploadFormValues,
} from "@/constants/forms/upload/upload";
import {
  RELEASE_SAVED,
  UPLOAD_FORM,
  RELEASE_EDIT_PAGE,
} from "@/constants/mixpanel";
import { createDraftUploadFormSchema } from "@/constants/forms/upload/draftUpload";
import { RELEASE_TYPE, RELEASE_VISIBILITY } from "@/constants/release";
const { SINGLE, COMPILATION } = RELEASE_TYPE;

// Utils
import {
  didVisiblityChange,
  formatReleaseUploadForMixpanel,
} from "@/utils/forms";
import {
  constructInitialUploadFormValues,
  constructInitialUploadFormValuesFromDraft,
} from "@/utils/upload";
import { getReleaseCompositeArgs } from "@/utils/selectors/splits";
import { trackClientEvent } from "@/utils/events/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

// Context
import { ArtistsAndSplitsProvider } from "@/store/ArtistsAndSplitsContext";

// Types
import type {
  AllocatedDraftRelease,
  AllocatedRelease,
} from "@/types/collaborators";
import type { generateCompositeSplitArgs } from "@/utils/splits";
import type { TrackErrorCodes } from "@/hooks/useJobsProgress";
import type { Path, ResolverOptions, Resolver } from "react-hook-form";
import type { UploadProgress } from "@/utils/uploadQueue";
import { ReleaseView } from "@/types/release";
import type { z } from "zod";

const { TRACK, RELEASE, SUBMITTED } = ReleaseView;

const getFullSchema = (
  trackCount: number,
  isLabel: boolean,
  isCompilation: boolean,
) => {
  const isSingleTrack = trackCount === 1;
  return isSingleTrack
    ? createSingleTrackUploadFormSchema(isLabel, isSingleTrack)
    : createUploadFormSchema(isLabel, isSingleTrack, isCompilation);
};

const getDraftSchema = (isLabel: boolean, isSingleTrack: boolean) => {
  return createDraftUploadFormSchema(isLabel, isSingleTrack);
};

const UploadForm = ({
  idOrHandle,
  creatorName,
  creatorHandle,
  isLabel,
  release,
  isDraft,
  email,
}: {
  email: string | undefined;
  idOrHandle: string;
  creatorName: string;
  creatorHandle: string;
  isLabel: boolean;
  release?: AllocatedRelease | AllocatedDraftRelease;
  isDraft?: boolean;
}) => {
  const isMobile = useIsMobileDevice();
  const page = usePageName();
  const isEditPage = page === RELEASE_EDIT_PAGE;
  const router = useRouter();

  const [releaseView, setReleaseView] = useState<ReleaseView>(RELEASE);
  const [isReleaseTitleSet, setIsReleaseTitleSet] = useState(isEditPage);
  const [trackCount, setTrackCount] = useState(0);
  const [editingTrackUuid, setEditingTrackUuid] = useState("");
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [appliedPrice, setAppliedPrice] = useState("");
  const [appliedPriceToAllTracks, setAppliedPriceToAllTracks] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({});
  const [artworkUploadProgress, setArtworkUploadProgress] = useState<number>(0);
  const [uploadReleaseJobId, setUploadReleaseJobId] = useState<string>();
  const [uploadedTracksUuids, setUploadedTracksUuids] = useState<string[]>([]);
  const [failedUploads, setFailedUploads] = useState<TrackErrorCodes>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [finalFormValues, setFinalFormValues] = useState<UploadFormValues>();
  const [releaseCompositeArgs, setReleaseCompositeArgs] = useState<ReturnType<
    typeof generateCompositeSplitArgs
  > | null>(null);
  const [hasConfirmedEmail, setHasConfirmedEmail] = useState(!!email);

  useEffect(() => {
    setReleaseCompositeArgs(
      getReleaseCompositeArgs(release as AllocatedRelease),
    );
  }, [release]);

  const { userId, session, jwt } = useUser();

  const defaultFormValues: UploadFormValues = useMemo(() => {
    return isDraft
      ? constructInitialUploadFormValuesFromDraft(
          release as AllocatedDraftRelease,
          isLabel,
        )
      : constructInitialUploadFormValues(release as AllocatedRelease, isLabel);
  }, [release, isLabel, isDraft]);

  const [detectedReleaseType, setDetectedReleaseType] = useState(SINGLE);
  const isCompilation = detectedReleaseType === COMPILATION;

  const rhfResolver = async (
    values: UploadFormValues,
    _context: unknown,
    _options: ResolverOptions<UploadFormValues>,
  ) => {
    const trackCount = values.tracks.length;
    const isSingleTrack = trackCount === 1;
    const isCompilation = values.releaseType === COMPILATION;
    const schemaToUse =
      values.releaseVisibility === RELEASE_VISIBILITY.PRIVATE &&
      !(isEditPage && !isDraft)
        ? getDraftSchema(isLabel, isSingleTrack)
        : getFullSchema(trackCount, isLabel, isCompilation);

    // delegate to the official resolver
    // @ts-expect-error - schemaToUse can be draft or full schema, but both validate UploadFormValues at runtime
    return zodResolver(schemaToUse)(values, _context, _options);
  };

  const form = useForm<UploadFormValues>({
    ...{
      defaultValues: defaultFormValues,
      mode: "onSubmit",
      reValidateMode: "onChange",
      resolver: rhfResolver as Resolver<UploadFormValues>,
    },
  });

  const { control, watch, handleSubmit, setValue, getValues, trigger } = form;

  const { releaseType, setUserChangedReleaseType } =
    useDetectReleaseType(control);

  useEffect(() => {
    setDetectedReleaseType(releaseType);
  }, [releaseType]);

  const { tracks, releaseArtists, releaseVisibility } = watch();

  const isEditingForm = [RELEASE, TRACK].includes(releaseView);

  const {
    jobData: releaseData,
    successfullySigned,
    dismissWithError,
    dismissWithSuccess,
  } = useUploadSignatures({
    isDraft,
    jobId: uploadReleaseJobId,
    isSubmitting,
    idOrHandle,
    artistName: creatorName,
    values: finalFormValues,
    isLabel,
    originalFormValues: defaultFormValues,
    originalReleaseData: release as AllocatedRelease,
    releaseVisibility,
    setIsSubmitting,
    setUploadReleaseJobId,
    setValue,
  });

  // show confirmation view after saving
  useEffect(() => {
    if (releaseData && successfullySigned) {
      setReleaseView(SUBMITTED);
      setIsSubmitting(false);
    }
  }, [releaseData, successfullySigned]);

  // update track count when tracks change
  useEffect(() => setTrackCount(tracks.length), [tracks]);

  // automatically switch to release view if editing track is removed
  useEffect(() => {
    const isEditingTrackRemoved = !tracks.some(
      ({ uuid }) => uuid === editingTrackUuid,
    );
    const isOneOrNoTracks = tracks.length <= 1;
    if (isOneOrNoTracks || isEditingTrackRemoved) viewRelease();
  }, [tracks, editingTrackUuid]);

  // automatically apply price to new tracks if appliedPriceToAllTracks is true
  useEffect(() => {
    if (appliedPriceToAllTracks && tracks.length > 0) {
      const lastTrackIndex = tracks.length - 1;
      const lastTrack = tracks[lastTrackIndex];
      if (!lastTrack.price) {
        setValue(`tracks.${lastTrackIndex}.price`, appliedPrice);
      }
    }
  }, [tracks, appliedPriceToAllTracks, appliedPrice, setValue]);

  // clear errors when switching to PRIVATE (means we've switched to potential draft)
  // note: on submit errors will be added to form (if any)
  const releaseVisibilityRef = useRef<RELEASE_VISIBILITY>(releaseVisibility);
  useEffect(() => {
    if (
      releaseVisibility === RELEASE_VISIBILITY.PRIVATE &&
      releaseVisibility !== releaseVisibilityRef.current
    ) {
      form.clearErrors();
    }
    releaseVisibilityRef.current = releaseVisibility;
  }, [releaseVisibility, form]);

  const displayArtistsNames = useMemo(() => {
    const artists = [
      // Include creator name first if not a label / is a compilation
      ...((!isLabel || isCompilation) && creatorName
        ? [{ name: creatorName }]
        : []),
      // Then include release artists
      ...(releaseArtists || []),
    ];

    return artists.length
      ? artists.map((artist) => artist.name).join(", ")
      : "Artist";
  }, [isLabel, isCompilation, creatorName, releaseArtists]);

  // Helper to manually set errors from Zod issues
  const setFormErrors = (errors: z.ZodIssue[]) => {
    for (const error of errors) {
      const pathString = error.path.join(".");
      if (pathString) {
        console.log(
          `Setting error for path: ${pathString}, message: ${error.message}`,
        );
        const path = `${pathString}` as Path<UploadFormValues>;
        form.setError(path, { type: "manual", message: error.message });
      } else {
        console.error("Global Zod error:", error.message);
        toast.error(error.message);
      }
    }
  };

  const handleFormSubmit = async (values: UploadFormValues) => {
    if (!userId || !session?.jwt) {
      toast.error("Please login to save your release");
      return;
    }

    setIsSubmitting(true);

    // draft functionality
    form.clearErrors();

    const isSingleTrack = trackCount === 1;
    const fullSchemaObject = getFullSchema(trackCount, isLabel, isCompilation);
    const draftSchemaObject = getDraftSchema(isLabel, isSingleTrack);

    const fullValidationResult = await fullSchemaObject.safeParseAsync(values);

    console.log("Full validation result:", fullValidationResult);

    if (fullValidationResult.success) {
      console.log("Form is fully valid. Calling uploadRelease...", values);
      const res = await uploadRelease(
        isDraft ? { ...values, releaseId: undefined } : values,
        session.isLabel ?? false,
        userId,
        releaseCompositeArgs,
        jwt,
        isDraft,
        defaultFormValues.releaseId, // pass initial form value for draft release Id
      );

      if (res.data?.jobId) {
        if (didVisiblityChange(release, values)) {
          trackClientEvent(RELEASE_SAVED, {
            isEditing: !!values.releaseId,
            visibility: values.releaseVisibility,
            creator: {
              id: userId,
              name: session.name,
              handle: session.handle,
            },
            collaborators: values.releaseCollaborators,
            release: formatReleaseUploadForMixpanel(values),
            page,
            location: UPLOAD_FORM,
          });
        }
        setUploadReleaseJobId(res.data.jobId);
        setFinalFormValues(values);
        // Keep isSubmitting true until signature flow completes
      } else {
        if (res.error) {
          console.error("uploadRelease error:", res.error);
        }
        dismissWithError("Failed to save your release. Please try again.");
        setIsSubmitting(false); // Ensure submission state is reset on error
      }
    } else {
      if (values.releaseVisibility === RELEASE_VISIBILITY.PRIVATE) {
        const draftValidationResult =
          await draftSchemaObject.safeParseAsync(values);
        console.log("Draft validation result:", draftValidationResult);

        if (draftValidationResult.success) {
          console.log("Saving as draft...");
          try {
            const draftRes = await saveDraftRelease(
              draftValidationResult.data,
              userId,
              jwt,
            );

            if (draftRes.success) {
              dismissWithSuccess("Draft saved succesfully!");
              form.reset(values); // Reset dirty state after successful save
              setIsSubmitting(false);
              router.push("/dashboard?tab=private");
            } else {
              console.error("Draft save failed:", draftRes.error);
              dismissWithError(
                `Failed to save draft: ${draftRes.error || "Unknown error"}`,
              );
              setIsSubmitting(false);
            }
          } catch (error) {
            console.error("Error calling saveDraftRelease:", error);
            dismissWithError(
              "An unexpected error occurred while saving the draft.",
            );
            setIsSubmitting(false);
          }
        } else {
          console.log(
            "Draft validation failed:",
            draftValidationResult.error.flatten(),
          );
          dismissWithError(
            "Cannot save draft. Please ensure required fields are filled.",
          );
          setFormErrors?.(draftValidationResult.error.issues); // Set errors using RHF helper
          setIsSubmitting(false);
        }
      } else {
        console.log(
          "Full validation failed for Public/Scheduled:",
          fullValidationResult.error.flatten(),
        );
        dismissWithError(
          "Please fix the errors before publishing or scheduling.",
        );
        setFormErrors?.(fullValidationResult.error.issues); // Set errors using RHF helper
        setIsSubmitting(false);
      }
    }
  };

  const applyPriceToAllTracks = (price: string) => {
    for (const [index] of tracks.entries()) {
      setValue(`tracks.${index}.price`, price);
    }
    setAppliedPriceToAllTracks(true);
    setAppliedPrice(price);

    // Check if the form has been submitted
    if (form.formState.isSubmitted) {
      // Revalidate the form to clear any existing price-related errors
      trigger();
    }
  };

  const viewRelease = () => {
    setEditingTrackUuid("");
    setReleaseView(RELEASE);
  };

  if (isMobile) return <DesktopOnlyMsg />;
  if (isEditingForm) {
    return (
      <>
        <BackButton />
        <FormProvider {...form}>
          <ArtistsAndSplitsProvider
            control={control}
            isLabel={isLabel}
            setValue={setValue}
            getValues={getValues}
          >
            {!hasConfirmedEmail ? (
              <EmailCollectionCredenza
                setHasConfirmedEmail={setHasConfirmedEmail}
              />
            ) : undefined}
            <form
              className="flex gap-[120px]"
              onSubmit={handleSubmit(handleFormSubmit, () => {
                toast.error("There are some required details missing ");
              })}
            >
              <ProgressDisplay
                failedUploads={failedUploads}
                artworkUploadProgress={artworkUploadProgress}
                uploadProgress={uploadProgress}
                isUploadingMedia={isUploadingMedia}
                setReleaseView={setReleaseView}
                setEditingTrackUuid={setEditingTrackUuid}
                setFailedUploads={setFailedUploads}
                setUploadedTracksUuids={setUploadedTracksUuids}
                setIsUploadingMedia={setIsUploadingMedia}
              />
              <div className="flex w-[440px] flex-col">
                <ArtworkDropzone
                  disabled={isSubmitting}
                  setFailedUploads={setFailedUploads}
                  setArtworkUploadProgress={setArtworkUploadProgress}
                />
                <ReleaseName
                  artistName={displayArtistsNames}
                  viewRelease={viewRelease}
                />
                <UploadAudio
                  creatorName={creatorName}
                  isLabel={isLabel}
                  editingTrackUuid={editingTrackUuid}
                  uploadedTracksUuids={uploadedTracksUuids}
                  disabled={isSubmitting}
                  setReleaseView={setReleaseView}
                  setEditingTrackUuid={setEditingTrackUuid}
                  setFailedUploads={setFailedUploads}
                  setUploadProgress={setUploadProgress}
                  setReleaseCompositeArgs={setReleaseCompositeArgs}
                />
              </div>
              <div className="flex w-[460px] flex-col">
                {releaseView === RELEASE ? (
                  <ReleaseForm
                    form={form}
                    releaseView={releaseView}
                    creatorHandle={creatorHandle}
                    creatorName={creatorName}
                    isLabel={isLabel}
                    isSubmitting={isSubmitting}
                    isUploadingMedia={isUploadingMedia}
                    isReleaseTitleSet={isReleaseTitleSet}
                    disabled={isSubmitting}
                    releaseType={releaseType}
                    setUserChangedReleaseType={setUserChangedReleaseType}
                    setIsReleaseTitleSet={setIsReleaseTitleSet}
                  />
                ) : (
                  <TrackForm
                    key={editingTrackUuid}
                    uuid={editingTrackUuid}
                    isLabel={isLabel}
                    releaseView={releaseView}
                    disabled={isSubmitting}
                    setReleaseView={setReleaseView}
                    setEditingTrackUuid={setEditingTrackUuid}
                    applyPriceToAllTracks={applyPriceToAllTracks}
                  />
                )}
              </div>
            </form>
          </ArtistsAndSplitsProvider>
        </FormProvider>
      </>
    );
  }
};

export default UploadForm;
