"use client";

import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/Credenza";
import { Button } from "@/components/ui/Button";
import { Separator } from "@/components/ui/Separator";
import { Text } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/Tooltip";
import Link from "next/link";
import Image from "next/image";

// Hooks
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useEffect, useRef, useState } from "react";

// Utils
import { getUsersById } from "@/utils/api/users";
import { cn } from "@/utils/tailwind";
import { captureException } from "@sentry/nextjs";

// Types
import type { BasicUser } from "@/types/users";
import type { Address } from "viem";
import type { GetEmailSubscribersBySubscriptionUserIdQuery } from "@/gql/types/__generated__/hasura/graphql";

export type SupportersCredenzaProps = {
  isOpen: boolean;
  supportersIds: Address[];
  referrerIds?: Address[];
  supportersIdsWithEarliestPurchaseTimestamp?: {
    id: Address;
    purchaseTimestamp: Date;
  }[];
  onOpenChange: (isOpen: boolean) => void;
  mailingListEnabled?: boolean;
  emailSubscribers?: NonNullable<
    GetEmailSubscribersBySubscriptionUserIdQuery["catalog_users"][0]["email_subscribers"]
  >;
};

export interface BasicUserWithEmailSub extends BasicUser {
  isSubscribed?: boolean;
  earliestPurchaseTimestamp?: Date | string;
}

export const SupportersCredenza = (props: SupportersCredenzaProps) => {
  const {
    isOpen,
    onOpenChange,
    mailingListEnabled,
    supportersIds: fanIds,
    supportersIdsWithEarliestPurchaseTimestamp,
    referrerIds,
  } = props;
  const isFetchComplete = useRef(false);
  const [supporters, setSupporters] = useState<BasicUserWithEmailSub[]>([]);

  const isDesktop = useMediaQuery();

  const subscriptionData = props.emailSubscribers || [];

  const subscribedSupporters = supporters.filter((s) => s.isSubscribed);

  const handleExportSubscribers = async () => {
    try {
      const supporterIds = supporters
        .filter((supporter) =>
          supportersIdsWithEarliestPurchaseTimestamp?.some(
            ({ id }) => id === supporter.id,
          ),
        )
        .map((x) => x.id);

      const response = await fetch("/api/exportEmailSubscribers", {
        method: "POST",
        body: JSON.stringify({
          supporters,
          supporterIds,
          fanIds,
          referrerIds,
        }),
      });

      if (!response.ok) {
        throw new Error("Export CSV failed");
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `subscribers-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      captureException(error);
    }
  };

  // sort supporters array by first priorizing earliest purchase timestamp, and priotitizing email subscribers to the top of the list
  const sortSupportersByPurchaseTimestampAndEmailSubscription = (
    supporters: BasicUserWithEmailSub[],
  ): BasicUserWithEmailSub[] => {
    const fallbackDate = new Date(0);
    return [...supporters].sort((a, b) => {
      const aTimestamp = new Date(
        a.earliestPurchaseTimestamp ?? fallbackDate,
      ).getTime();
      const bTimestamp = new Date(
        b.earliestPurchaseTimestamp ?? fallbackDate,
      ).getTime();
      if (a.isSubscribed && !b.isSubscribed) return -1; // a is subscribed, b is not
      if (!a.isSubscribed && b.isSubscribed) return 1; // b is subscribed, a is not
      return aTimestamp - bTimestamp; // both are subscribed or not, sort by timestamp
    });
  };

  useEffect(() => {
    const fetchSupporters = async () => {
      if (isFetchComplete.current) {
        return;
      }
      try {
        const fetchedSupporters = (await getUsersById(
          fanIds,
        )) as BasicUserWithEmailSub[];

        const fallbackDate = new Date(0);

        if (subscriptionData && fetchedSupporters) {
          const mergedSupporters = fetchedSupporters.map((s) => ({
            ...s,
            isSubscribed:
              subscriptionData?.some((sub) => sub.subscriber.id === s.id) ??
              false,
            earliestPurchaseTimestamp:
              supportersIdsWithEarliestPurchaseTimestamp?.find(
                (sp) => sp.id === s.id,
              )?.purchaseTimestamp ?? fallbackDate,
          }));
          const sortedMergedSupporters =
            sortSupportersByPurchaseTimestampAndEmailSubscription(
              mergedSupporters,
            );
          setSupporters(sortedMergedSupporters);
        } else {
          const sortedSupporters =
            sortSupportersByPurchaseTimestampAndEmailSubscription(
              fetchedSupporters,
            );
          setSupporters(sortedSupporters);
        }
        isFetchComplete.current = true;
      } catch (error) {
        console.error("Error fetching supporters:", error);
      }
    };

    fetchSupporters();
  }, [fanIds, subscriptionData, supportersIdsWithEarliestPurchaseTimestamp]);

  return (
    <Credenza open={isOpen} onOpenChange={onOpenChange}>
      <CredenzaContent
        aria-describedby={undefined}
        className={cn("max-h-125", isDesktop && "w-100")}
      >
        <CredenzaHeader>
          <CredenzaTitle className="text-center">
            {mailingListEnabled ? "Fans" : "Supporters"}
          </CredenzaTitle>
        </CredenzaHeader>
        <CredenzaBody
          className={cn(
            "flex flex-col gap-4 overflow-y-auto",
            !isDesktop && "pb-6",
          )}
        >
          {mailingListEnabled && (
            <div className="inline-flex items-center justify-between">
              <Text className="text-muted-foreground">
                {subscribedSupporters.length} fan
                {subscribedSupporters.length !== 1 ? "s" : ""} on mailing list
              </Text>
              <Button
                onClick={handleExportSubscribers}
                size="sm"
                disabled={supporters.length === 0}
                variant="secondary"
                className="ml-auto"
              >
                Export fans
              </Button>
            </div>
          )}
          <TooltipProvider>
            {supporters.map((supporter, index) => {
              const { id, name, handle, picture_uri } = supporter;
              return (
                <div key={id} className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/${handle ?? id}`}
                        aria-label={`View profile of ${name}`}
                      >
                        <Avatar userId={id} username={name} src={picture_uri} />
                      </Link>
                      <Link
                        href={`/${handle ?? id}`}
                        className="truncate text-foreground hover:underline"
                      >
                        @{handle}
                      </Link>
                    </div>
                    {mailingListEnabled && (
                      <div className="flex gap-2">
                        {supportersIdsWithEarliestPurchaseTimestamp?.some(
                          ({ id }) => id === supporter.id,
                        ) && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Image
                                alt="Purchase"
                                src="/assets/icons/misc/purchase.svg"
                                width={24}
                                height={24}
                              />
                            </TooltipTrigger>
                            <TooltipContent className="px-3 py-2" side="left">
                              <Text variant="textSmall">
                                Purchased your work
                              </Text>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {referrerIds?.includes(supporter.id) && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Image
                                alt="Purchase"
                                src="/assets/icons/misc/referral-rewards-gray.svg"
                                width={24}
                                height={24}
                              />
                            </TooltipTrigger>
                            <TooltipContent className="px-3 py-2" side="left">
                              <Text variant="textSmall">
                                Referred someone to your work
                              </Text>
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {supporter.isSubscribed && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Image
                                alt="Mail"
                                src="/assets/icons/misc/mail.svg"
                                width={24}
                                height={24}
                              />
                            </TooltipTrigger>
                            <TooltipContent className="px-3 py-2" side="left">
                              <Text variant="textSmall">
                                On your mailing list
                              </Text>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    )}
                  </div>
                  {index < supporters.length - 1 && <Separator />}
                </div>
              );
            })}
          </TooltipProvider>
        </CredenzaBody>
      </CredenzaContent>
    </Credenza>
  );
};
