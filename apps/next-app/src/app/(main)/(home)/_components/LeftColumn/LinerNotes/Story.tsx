// Components
import { Heading, Text, textVariants } from "@/components/ui/Typography";
import Image from "next/image";
import Link from "next/link";

// Utils
import { trackClientEvent } from "@/utils/events/client";
import { cn } from "@/utils/tailwind";

// Constants
import { LINK_CLICKED, HOME_PAGE, LINER_NOTES } from "@/constants/mixpanel";

// Types
import type { FeaturedStory as FeaturedStoryType } from "@/types/selectors";
import type { FeaturedItemImagePosition } from "@/constants/forms/admin";

const GradientOverlay = () => (
  <div className="absolute inset-0 -z-[5] h-full w-full bg-gradient-to-t from-[black]/90 via-black/60 via-[50%] to-black/0" />
);

const HoverOverlay = () => (
  <div className="absolute inset-0 -z-[4] h-full w-full bg-white/10 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
);

const ExternalLinkIcon = () => (
  <Image
    src="/assets/icons/misc/link.svg"
    alt="External link"
    width={20}
    height={20}
    className="absolute right-3 top-3 opacity-0 drop-shadow-lg transition-opacity duration-200 group-hover:opacity-100"
  />
);

type StoryProps = {
  story: FeaturedStoryType;
  imagePosition: FeaturedItemImagePosition;
};

export const Story = ({ story, imagePosition }: StoryProps) => {
  const { title, description, url, image_uri } = story;
  const objectPosition =
    imagePosition === "top"
      ? "object-top"
      : imagePosition === "bottom"
        ? "object-bottom"
        : "object-center";

  const trackStoryClick = () => {
    trackClientEvent(LINK_CLICKED, {
      type: "story",
      path: url,
      story,
      page: HOME_PAGE,
      location: LINER_NOTES,
    });
  };

  return (
    <Link
      onClick={trackStoryClick}
      href={url}
      target="_blank"
      passHref
      className="group relative flex min-h-[200px] w-[320px] min-w-[320px] flex-shrink-0 justify-center overflow-hidden rounded-md border border-border transition-all duration-200 hover:border-popover sm:h-[240px] sm:w-[504px] sm:min-w-[504px]"
    >
      <Image
        src={image_uri}
        alt={`Cover image for ${title} on Liner Notes`}
        fill
        priority
        draggable={false}
        className={cn(
          "absolute inset-0 -z-10 select-none object-cover w-full h-full",
          objectPosition,
        )}
      />
      <GradientOverlay />
      <HoverOverlay />
      <ExternalLinkIcon />
      <div className="flex h-full w-full items-end justify-start px-4 pb-4">
        <div className="flex w-[90%] flex-col gap-1 sm:gap-2 md:w-[80%]">
          <Heading
            variant="h5"
            className={cn(
              "line-clamp-2 min-w-0 text-balance text-left sm:leading-normal leading-tight sm:text-xl sm:font-medium",
              textVariants({ variant: "text" }),
            )}
          >
            {title}
          </Heading>
          <Text
            variant="textSmall"
            className="line-clamp-2 text-balance text-left leading-tight text-foreground-dim"
          >
            {description}
          </Text>
        </div>
      </div>
    </Link>
  );
};
