// Components
import { Heading, Text } from "@/components/ui/Typography";
import { cn } from "@/utils/tailwind";
import Image from "next/image";
import Link from "next/link";

// Types
import type { FeaturedItem } from "@/types/selectors";

type StoryProps = { story: FeaturedItem };

export const Story = ({ story }: StoryProps) => {
  const { title, description, url, image_uri, image_position } = story;
  const objectPosition =
    image_position === "top"
      ? "object-top"
      : image_position === "bottom"
        ? "object-bottom"
        : "object-center";

  // Handle nullable fields
  if (!url || !image_uri) return null;

  return (
    <div className="group relative h-[480px] w-full overflow-hidden sm:h-[580px]">
      <Link href={url} className="block h-full w-full">
        {/* Inset image container */}
        <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-card">
          {/* Background image */}
          <Image
            src={image_uri}
            alt={`Cover image for ${title} on Liner Notes`}
            fill
            className={cn(
              "object-cover transition-transform duration-300 ease-out sm:group-hover:scale-105",
              objectPosition,
            )}
            draggable={false}
            priority={false}
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 z-[5] h-full w-full bg-background/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

          {/* Gradient overlay */}
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/40 to-transparent" />

          {/* External link icon */}
          <Image
            src="/assets/icons/misc/link.svg"
            alt="External link"
            width={20}
            height={20}
            className="absolute bottom-3 right-3 z-30 opacity-0 drop-shadow-lg transition-opacity duration-200 group-hover:opacity-100"
          />

          {/* Text overlay */}
          <div className="absolute left-0 top-0 z-20 flex w-full flex-col gap-y-2 p-4 sm:p-6">
            <Heading
              as="h4"
              className="text-balance text-2xl font-medium leading-tight text-foreground"
            >
              {title}
            </Heading>
            <Text
              variant="textSmall"
              className="line-clamp-3 leading-tight text-gray-300"
            >
              {description}
            </Text>
          </div>
        </div>
      </Link>
    </div>
  );
};
