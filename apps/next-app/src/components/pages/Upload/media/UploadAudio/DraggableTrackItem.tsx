// Components
import { Text } from "@/components/ui/Typography";
import Image from "next/image";
import { TrackItemDropdown } from "./TrackItemDropdown";
import { BuyToPlayTooltip } from "./BuyToPlayTooltip";

// Hooks
import { useFormContext, useWatch } from "react-hook-form";
import { useRef, useMemo } from "react";

// Utils
import { useDrag, useDrop } from "react-dnd";
import { cn } from "@/utils/tailwind";

// Types
import type { UploadFormValues } from "@/constants/forms/upload/upload";
import type { UUID } from "@/types/misc";

interface DragItem {
  type: string;
  index: number;
  uuid?: UUID;
}

interface DraggableTrackItemProps {
  tracks: UploadFormValues["tracks"];
  releaseArtists?: UploadFormValues["releaseArtists"];
  index: number;
  title: string;
  order: number;
  uuid: UUID;
  editingTrackUuid: UUID;
  creatorName: string;
  isLabel: boolean;
  isSingleTrack: boolean;
  hasError: boolean;
  isUploaded: boolean;
  disabled: boolean;
  removeTrack: (uuid: UUID) => void;
  editTrack: (uuid: UUID) => void;
  moveTrack: (dragIndex: number, hoverIndex: number) => void;
}
export const DraggableTrackItem = ({
  tracks,
  releaseArtists,
  index,
  title,
  order,
  uuid,
  editingTrackUuid,
  creatorName,
  isLabel,
  isSingleTrack,
  hasError,
  isUploaded,
  disabled,
  removeTrack,
  editTrack,
  moveTrack,
}: DraggableTrackItemProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const displayArtists = useMemo(() => {
    const track = tracks[index];
    const trackArtists = track.trackArtists || [];

    // Sort track artists: release artists first, then track-specific artists
    const sortedArtists = [
      // If not a label, include creator (artist) name
      ...(!isLabel && creatorName ? [{ name: creatorName }] : []),
      // First, include release level artists
      ...trackArtists.filter((artist) =>
        releaseArtists?.some((ra) => ra.id === artist.id),
      ),
      // Then, include remaining track artists
      ...trackArtists.filter(
        (artist) => !releaseArtists?.some((ra) => ra.id === artist.id),
      ),
    ];

    return sortedArtists.length
      ? sortedArtists.map((artist) => artist.name).join(", ")
      : "Artist";
  }, [releaseArtists, tracks, index, creatorName, isLabel]);

  const [{ isDragging }, drag] = useDrag({
    type: "track",
    item: { type: "track", index, uuid: tracks[index]?.uuid },
    canDrag: !disabled,
    collect: (monitor) => ({ isDragging: !!monitor.isDragging() }),
  });

  const [, drop] = useDrop({
    accept: "track",
    hover(item: DragItem, monitor) {
      if (!ref.current) return;

      // Find the current index of the dragged item in the tracks array
      const currentDragIndex = tracks.findIndex(
        (track) => item.uuid === track.uuid,
      );
      const hoverIndex = index;

      if (currentDragIndex === hoverIndex) return;

      if (monitor.isOver({ shallow: true })) {
        moveTrack(currentDragIndex, hoverIndex);
        item.index = hoverIndex;
      }
    },
  });

  drag(drop(ref));

  const { control } = useFormContext<UploadFormValues>();

  const buyToPlay = useWatch({ control, name: `tracks.${index}.buyToPlay` });
  const isTrackBeingEdited = editingTrackUuid === uuid;
  const editingStyles = isTrackBeingEdited ? "bg-secondary" : "bg-background";
  const titleStyles = isUploaded ? "text-foreground" : "text-muted-foreground";

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
    <div
      ref={ref}
      onClick={() => editTrack(uuid)}
      className={cn(
        isDragging ? "cursor-grabbing opacity-5" : "cursor-pointer",
        editingStyles,
        "w-full px-4 py-3 rounded-lg select-none hover:bg-secondary-hover active:bg-secondary-active",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex w-full min-w-6 max-w-6 justify-center">
            {hasError ? (
              <Image
                src="/assets/icons/misc/error.svg"
                alt="Error"
                width={24}
                height={24}
              />
            ) : (
              <Text className="text-muted-foreground">{order}</Text>
            )}
          </div>
          <div className="flex flex-col">
            <Text
              className={cn(
                titleStyles,
                isTrackBeingEdited ? "font-semibold" : "font-medium",
                "max-w-75 truncate leading-0",
              )}
            >
              {title}
            </Text>

            <Text variant="caption" className="text-muted-foreground">
              {displayArtists}
            </Text>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <BuyToPlayTooltip hidden={!buyToPlay} />
          <TrackItemDropdown
            uuid={uuid}
            isSingleTrack={isSingleTrack}
            removeTrack={removeTrack}
            editTrack={editTrack}
          />
        </div>
      </div>
    </div>
  );
};
