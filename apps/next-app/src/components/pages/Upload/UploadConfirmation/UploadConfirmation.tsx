"use client";

// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";
import Link from "next/link";
import { UploadConfirmationButtons } from "./UploadConfirmationButtons";
import { UrlCard } from "@/components/pages/Release/Share/UrlCard";

// Hooks
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Utils
import { getReleaseArtistText } from "@/utils/selectors/release";
import { getTracksText } from "@/utils/strings";
import { getArweaveUri } from "@/utils/links";
import { formatDate } from "date-fns";

// Constants
import { CATALOG_URL } from "@/constants/links";
import { RELEASE_VISIBILITY } from "@/constants/release";
const { PUBLIC, PRIVATE } = RELEASE_VISIBILITY;

// Types
import type { getReleaseConfirmation } from "@/utils/api/releases";
import type { Releases } from "@/gql/types/__generated__/hasura/graphql";

type UploadConfirmationProps = {
  releaseData: NonNullable<Awaited<ReturnType<typeof getReleaseConfirmation>>>;
};

const UploadConfirmation = ({ releaseData }: UploadConfirmationProps) => {
  const releaseVisibility = releaseData.is_hidden_by_artist ? PRIVATE : PUBLIC;

  const { title, creator, short_url, private_url, type, release_date } =
    releaseData;

  const isScheduled = new Date(release_date) > new Date();
  const shortUrl =
    releaseVisibility === PUBLIC && !isScheduled ? short_url : private_url;

  const artworkSrc = getArweaveUri(releaseData.artwork_uri);
  const path = `${creator.handle}/release/${shortUrl}`;
  const numTracks = releaseData.tracks_aggregate.aggregate?.count || 1;
  const url = CATALOG_URL + path;
  const isPrivate = releaseVisibility === PRIVATE;
  const href = `/${path}`;

  const formattedReleaseDateWithTime = formatDate(
    release_date,
    "MMM d, yyyy 'at' h:mmaaa",
  );

  const headingText = isScheduled
    ? "Release scheduled!"
    : isPrivate
      ? "Release saved!"
      : "Release published!";
  const subText = isScheduled
    ? "Use the link below to share your release privately before it goes live.\nYou can access and reset this link at any time via your dashboard."
    : isPrivate
      ? "This release is set to private and can only be shared using the link below.\nYou can access and reset this link at any time via your dashboard."
      : "Your release is live and ready to share.";
  const artistText = getReleaseArtistText(releaseData);

  const router = useRouter();

  useEffect(() => {
    router.prefetch(href);
  }, [router, href]);

  if (!releaseData) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="flex min-w-[725px] max-w-[850px] flex-col gap-4">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-6">
            <Heading variant="h3" as="h1">
              {headingText}
            </Heading>
            {isScheduled && (
              <Badge
                className="bg-popover px-3.5 py-2 text-foreground hover:bg-popover"
                variant="secondary"
              >
                <div className="flex gap-2">
                  <Image
                    width={20}
                    height={20}
                    alt="Scheduled release"
                    src="/assets/icons/misc/scheduled.svg"
                  />
                  <Text
                    variant="textSmall"
                    className="my-auto text-foreground-dim"
                  >
                    Scheduled for {formattedReleaseDateWithTime}
                  </Text>
                </div>
              </Badge>
            )}
          </div>
          <Text className="whitespace-pre-line text-lg leading-7">
            {subText}
          </Text>
        </div>
        <div className="flex min-w-[750px] items-center gap-6 rounded-2xl border bg-card p-7">
          <Link
            href={href}
            draggable={false}
            className="flex flex-col items-center justify-center"
          >
            <Image
              src={artworkSrc}
              width={200}
              height={200}
              draggable={false}
              alt={`Artwork for ${title} by ${creator.name}`}
              className="aspect-square min-h-50 min-w-50 shrink-0 rounded-xl object-cover"
              priority
            />
          </Link>
          <div className="flex w-auto flex-grow flex-col gap-4 truncate px-1">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Heading
                  as="h2"
                  className="max-w-[420px] truncate text-2xl font-medium"
                >
                  {title}
                </Heading>
              </div>
              <Heading as="h5" className="text-muted-foreground">
                <span className="flex w-full items-center gap-1">
                  <span className="min-w-0 max-w-full flex-shrink truncate">
                    {artistText}
                  </span>
                  <span className="mx-1">•</span>
                  <span className="flex-shrink-0 whitespace-nowrap">
                    {type} • {numTracks} {getTracksText(numTracks)}
                  </span>
                </span>
              </Heading>
            </div>
            <UrlCard
              url={url}
              hasCopyButton
              className="justify-between bg-popover"
            />
            <UploadConfirmationButtons
              release={releaseData as Releases}
              releaseHref={href}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadConfirmation;
