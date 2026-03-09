// Components
import { headingVariants, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { RemoveButton } from "./RemoveButton";

// Utils
import { getRequestCookie } from "@/utils/api/session";
import { cookies } from "next/headers";
import { cn } from "@/utils/tailwind";

// Types
import type { FeaturedStory as FeaturedStoryType } from "@/types/selectors";

type FeaturedStoryProps = {
  id: string;
  story: FeaturedStoryType;
  imagePosition: "top" | "center" | "bottom";
};

export const FeaturedStory = async ({
  id,
  story,
  imagePosition,
}: FeaturedStoryProps) => {
  const { title, description, url, image_uri } = story;
  const session = await getRequestCookie(await cookies());

  return (
    <div className="flex gap-4">
      <Link href={url} className="w-fit">
        <Image
          src={image_uri}
          alt={`Cover image for ${title} on Liner Notes`}
          width={237}
          height={237}
          className="aspect-square w-full rounded-lg object-cover"
        />
      </Link>
      <div className="flex flex-col gap-2">
        <Link
          href={url}
          target="_blank"
          className={cn(headingVariants({ variant: "h3" }), "hover:underline")}
        >
          {title}
        </Link>
        <Text variant="caption" className="uppercase text-accent-foreground">
          STORY
        </Text>
        <Text variant="textSmall" className="text-muted-foreground">
          {description}
        </Text>
        <Text variant="caption" className="text-muted-foreground">
          Image position: {imagePosition}
        </Text>
        <div className="flex gap-2">
          <Button variant="icon" size="iconSmall" disabled>
            <Image
              src="/assets/icons/misc/edit.svg"
              alt="Edit featured item"
              width={16}
              height={16}
            />
          </Button>
          <RemoveButton id={id} jwt={session?.jwt} />
        </div>
      </div>
    </div>
  );
};
