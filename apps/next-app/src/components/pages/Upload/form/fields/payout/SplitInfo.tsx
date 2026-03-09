// Components
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/Tooltip";
import { Heading, Text } from "@/components/ui/Typography";
import { SplitItem } from "./SplitItem";
import { AddSplitButton } from "./AddSplitButton";
import { AddRowButton } from "./AddRowButton";
import { SplitEvenlyButton } from "./SplitEvenlyButton";
import { ApplySplitsToAll } from "./ApplySplitsToAllButton";
import { TotalAllocation } from "./TotalAllocation";
import { CustomError } from "@/components/CustomError";
import Image from "next/image";
import Link from "next/link";

// Styles
import { SPLITS_TABLE_HEADER_LEFT, SPLITS_TABLE_HEADER_RIGHT } from "./styles";

// Hooks
import {
  type Control,
  useWatch,
  useFormContext,
  useFormState,
} from "react-hook-form";

// Types
import type {
  RootArtistsFieldName,
  RootSplitFieldName,
  RootSplitsFieldName,
  RootTrackFieldName,
} from "@/types/form";
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { Splits } from "@/constants/forms/upload/splits";
import type { FieldErrors } from "react-hook-form";
import { ReleaseView } from "@/types/release";
import type { UUID } from "@/types/misc";

type SplitInfoProps = {
  control: Control<UploadFormValues>;
  releaseView: ReleaseView;
  disabled: boolean;
  isLabel?: boolean;
  trackUuid?: UUID;
  rootTrackFieldName?: RootTrackFieldName;
};

export const SplitInfo = ({
  control,
  releaseView,
  disabled,
  isLabel,
  trackUuid,
  rootTrackFieldName,
}: SplitInfoProps) => {
  const { setValue, getValues } = useFormContext();
  const { errors } = useFormState<UploadFormValues>();
  const isReleaseView = releaseView === ReleaseView.RELEASE;

  const releaseSplits = useWatch({ control, name: "releaseSplits" });

  const trackSplits =
    rootTrackFieldName &&
    (getValues(`${rootTrackFieldName}.trackSplits`) as Splits);

  const tracks = getValues("tracks");

  const splits = isReleaseView ? releaseSplits : trackSplits;

  const removeSplit = (uuid: UUID) => {
    const newSplits = splits?.filter((split) => split.uuid !== uuid);
    if (newSplits?.length === 1) {
      newSplits[0].percentage = "100";
    }
    setValue(
      isReleaseView ? "releaseSplits" : `${rootTrackFieldName}.trackSplits`,
      newSplits,
    );
  };

  const splitsCount = splits?.length ?? 0;
  const shouldShowSplits = splitsCount > 1;
  const showTotalAllocation = splitsCount > 1;

  const rootFieldName = (
    trackUuid && rootTrackFieldName
      ? `${rootTrackFieldName}.trackSplits`
      : "releaseSplits"
  ) as RootSplitsFieldName;

  const splitsError = isReleaseView
    ? (errors.releaseSplits as { message: string })?.message
    : rootTrackFieldName
      ? (
          (errors.tracks as FieldErrors<UploadFormValues["tracks"]>)?.[
            Number(rootTrackFieldName.split(".")[1])
          ]?.trackSplits as { message: string }
        )?.message
      : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Heading variant="h5" className="font-sans text-base font-semibold">
            Add splits
          </Heading>
          <div className="flex items-center">
            <Text className="text-foreground-dim">
              Automatically share earnings with others&nbsp;
            </Text>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Image
                    src="/assets/icons/misc/info.svg"
                    alt="Info icon"
                    width={16}
                    height={16}
                    draggable={false}
                    className="select-none"
                  />
                </TooltipTrigger>
                <TooltipContent className="max-w-[245px] px-3 py-2">
                  <Text className="text-sm">
                    Recipients can withdraw funds by logging in with the account
                    or email you add below.{" "}
                    <Link
                      href="https://www.notion.so/catalogworks/Catalog-FAQ-85221f0627554870a73f2b0e711ee69b?pvs=4#775d053d87124a21ad80a603cfed9a1b"
                      target="_blank"
                      className="underline"
                    >
                      Learn more
                    </Link>
                  </Text>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        {!shouldShowSplits && (
          <AddSplitButton trackUuid={trackUuid} disabled={disabled} />
        )}
      </div>
      {shouldShowSplits && (
        <div className="w-full overflow-visible rounded-lg border border-border">
          <table className="w-full overflow-visible">
            <thead className="bg-muted/20">
              <tr>
                <th className={SPLITS_TABLE_HEADER_LEFT}>Recipients</th>
                <th className={SPLITS_TABLE_HEADER_RIGHT}>Allocation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {splits?.map((split, index) => {
                const rootFieldName: RootSplitFieldName =
                  trackUuid && rootTrackFieldName
                    ? `${rootTrackFieldName}.trackSplits.${index}`
                    : `releaseSplits.${index}`;

                const artistsFieldName: RootArtistsFieldName =
                  trackUuid && rootTrackFieldName
                    ? `${rootTrackFieldName}.trackArtists`
                    : "releaseArtists";

                return (
                  <tr key={split.uuid}>
                    <td colSpan={2} className="p-0">
                      <SplitItem
                        artistsFieldName={artistsFieldName}
                        split={split}
                        splits={splits}
                        disabled={disabled}
                        rootFieldName={rootFieldName}
                        trackUuid={trackUuid}
                        removeSplit={removeSplit}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Buttons and Total Allocation in same row */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        {/* Left side - Manage split buttons */}
        <div className="flex flex-wrap gap-2">
          {shouldShowSplits && (
            <AddRowButton trackUuid={trackUuid} disabled={disabled} />
          )}
          {splitsCount > 1 && (
            <SplitEvenlyButton rootFieldName={rootFieldName} />
          )}
          {splitsCount > 1 && isLabel && tracks.length > 1 && (
            <ApplySplitsToAll rootFieldName={rootFieldName} />
          )}
        </div>

        {/* Right side - Total Allocation only */}
        {showTotalAllocation && (
          <div className="ml-auto flex items-center pr-2">
            <TotalAllocation splits={splits ?? []} />
          </div>
        )}
      </div>

      {splitsError && (
        <div className="flex w-full justify-end">
          <CustomError error={splitsError} className="w-auto flex-initial" />
        </div>
      )}
    </div>
  );
};
