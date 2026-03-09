// Components
import { Text, textVariants } from "@/components/ui/Typography";
import { buttonVariants } from "@/components/ui/Button";
import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar/Avatar";

// Utils
import { getOptimizedImageUrl } from "@/utils/images";
import { formatTimeAgo } from "@/utils/date";
import { cn } from "@/utils/tailwind";

// Types
import type { Address } from "viem";

export const NotificationContainer = ({
  children,
}: { children: React.ReactNode }) => (
  <div className="flex w-full items-center justify-between gap-2 rounded-xl p-2 hover:bg-card sm:gap-4 sm:p-4">
    {children}
  </div>
);

export const NotificationLeft = ({
  children,
  isUnread,
}: { children: React.ReactNode; isUnread: boolean }) => (
  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
    {isUnread && <div className="h-2 w-2 rounded-full bg-brand" />}
    {children}
  </div>
);

type NotificationAvatarProps = {
  href: string;
  userId: Address;
  username: string;
  avatarUri?: string | null;
};

export const NotificationAvatar = ({
  href,
  userId,
  username,
  avatarUri,
}: NotificationAvatarProps) => (
  <Link href={href} passHref>
    <Avatar
      userId={userId}
      username={username}
      src={getOptimizedImageUrl({ imageUri: avatarUri, isAvatar: true })}
      size="md"
    />
  </Link>
);

type NotificationUserProps = { href: string; name: string };

export const NotificationUser = ({ href, name }: NotificationUserProps) => (
  <Link
    href={href}
    className={cn(
      textVariants({ variant: "text" }),
      buttonVariants({ variant: "link", widthMode: "fit" }),
    )}
  >
    {name}
  </Link>
);

export const NotificationText = ({
  children,
}: { children: React.ReactNode }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
);

const NotificationTime = ({ timestamp }: { timestamp: string }) => (
  <Text variant="caption">{formatTimeAgo(timestamp)}</Text>
);

type NotificationDetailsProps = {
  text: string;
  linkText?: string;
  linkHref?: string;
  timestamp: Date;
};

export const NotificationDetails = ({
  text,
  linkText,
  linkHref,
  timestamp,
}: NotificationDetailsProps) => (
  <div className="flex min-w-0 items-center gap-2">
    <Text className="flex min-w-0 items-center text-muted-foreground">
      {text}
      {linkHref && linkText && (
        <Link
          href={linkHref}
          className={cn(
            textVariants({ variant: "text" }),
            buttonVariants({ variant: "link", widthMode: "fit" }),
            "truncate ml-1 block rounded-none underline-offset-1",
          )}
        >
          {linkText}
        </Link>
      )}
    </Text>
    {/* @ts-expect-error - followedAt is a string, but typed as a Date */}
    <NotificationTime timestamp={timestamp} />
  </div>
);

type NotificationArtworkProps = {
  href: string;
  title: string;
  creatorName: string;
  artworkUri: string;
};

export const NotificationArtwork = ({
  href,
  title,
  creatorName,
  artworkUri,
}: NotificationArtworkProps) => (
  <Link href={href} className="shrink-0" passHref>
    <Image
      src={getOptimizedImageUrl({
        imageUri: artworkUri,
        options: { width: 100, height: 100 },
      })}
      alt={`Artwork for ${title} by ${creatorName}`}
      width={44}
      height={44}
      className="aspect-square select-none rounded-sm object-cover"
    />
  </Link>
);
