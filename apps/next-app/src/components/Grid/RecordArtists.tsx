// Components
import { Text, type TextVariantPropType } from "@/components/ui/Typography";
import Link from "next/link";

// Utils
import { flattenPlayableRecord } from "@/utils/selectors/record";
import { cn } from "@/utils/tailwind";
import { constructReferralLink } from "@/utils/referralRewards";

// Types
import type { PlayableRecord } from "@/types/selectors";
import type { HasReferralCode } from "@/types/referralRewards";

type RecordArtistsProps = {
  referrer?: HasReferralCode;
  record: PlayableRecord;
  as?: "span" | "p";
  variant?: TextVariantPropType["variant"];
  className?: string;
  textSize?: "text-base";
};

export const RecordArtists = ({
  referrer,
  record,
  as,
  variant = "caption",
  className,
  textSize,
}: RecordArtistsProps) => {
  const { creator, displayedCollaborators, showCreator } =
    flattenPlayableRecord(record);

  return (
    <div className={cn("-mt-1 truncate text-muted-foreground", className)}>
      {showCreator && (
        <Text
          as={as}
          variant={variant}
          className={cn("w-fit hover:underline", textSize)}
        >
          <Link href={constructReferralLink(`/${creator.handle}`, referrer)}>
            {creator.name}
          </Link>
        </Text>
      )}
      {displayedCollaborators?.map(({ user }, i) => (
        <Text key={user.id} as={as} variant={variant}>
          {(!creator.isLabel || i !== 0) && ", "}
          <Link
            href={constructReferralLink(`/${user.handle}`, referrer)}
            className={cn("w-fit hover:underline", textSize)}
          >
            {user.name}
          </Link>
        </Text>
      ))}
    </div>
  );
};
