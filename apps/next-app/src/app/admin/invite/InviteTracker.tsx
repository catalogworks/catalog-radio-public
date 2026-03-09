"use client";

// Components
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { Avatar } from "@/components/Avatar/Avatar";

// Hooks
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/store/UserContext";
import { useState } from "react";

// Utils
import { getCreatorsInvitedByCurator } from "@/utils/api/users";
import { makeGqlRequest } from "@/utils/requests";
import { formatTimestamp } from "@/utils/date";
import { cn } from "@/utils/tailwind";

// Constants
import { IS_PROD_ENV } from "@/constants/env";

// Types
import {
  GetCreatorsForTrackerDocument,
  type GetCreatorsForTrackerQuery,
} from "@/gql/types/__generated__/hasura/graphql";

type Creator = GetCreatorsForTrackerQuery["catalog_users"][number];

const getStatus = (releases: Creator["releases"], hasLoggedIn: boolean) => {
  if (!hasLoggedIn && !releases.length) return "🦗🦗🦗";
  if (!releases.length) return "No uploads";
  if (releases.every((release) => release.is_hidden_by_artist))
    return `${releases.length} draft release${releases.length > 1 ? "s" : ""}`;
  const numPublicReleases = releases.filter(
    (release) => !release.is_hidden_by_artist,
  ).length;
  return `${numPublicReleases} public release${
    numPublicReleases > 1 ? "s" : ""
  }`;
};

export const InviteTracker = () => {
  const { jwt, session } = useUser();
  const { address, isCurator } = session ?? {};

  const [curatorError, setCuratorError] = useState(false);

  const {
    data: creators,
    isLoading,
    error: fetchError,
  } = useQuery({
    queryKey: ["get-creators"],
    queryFn: async () => {
      // if user is a curator, only fetch creators they've invited
      if (isCurator && address) {
        const { creators, success, error } =
          await getCreatorsInvitedByCurator(address);
        if (success) {
          setCuratorError(false);
          return creators;
        }
        if (error) {
          setCuratorError(true);
          return [];
        }
      }
      // otherwise it's an admin, so we fetch all creators
      const vars = { isDev: !IS_PROD_ENV };
      const operation = GetCreatorsForTrackerDocument;
      return await makeGqlRequest({ operation, vars, jwt }).then((res) => res);
    },
    select: (res) =>
      "data" in res ? res?.data?.catalog_users : (res as Creator[]),
    enabled: !!session?.address,
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[25%] font-bold">Name</TableHead>
          <TableHead className="w-[5%] px-2 font-bold">Type</TableHead>
          <TableHead className="w-[25%] font-bold">Email</TableHead>
          <TableHead className="w-[15%] font-bold">Invited by</TableHead>
          <TableHead className="w-[10%] min-w-30 font-bold">
            Date invited
          </TableHead>
          <TableHead className="w-[10%] font-bold">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(isLoading || !jwt) && (
          <TableRow>
            <TableCell colSpan={4}>
              <Spinner />
            </TableCell>
          </TableRow>
        )}
        {(fetchError || curatorError) && (
          <TableRow>
            <TableCell colSpan={4} className="text-destructive">
              Error fetching creators, please refresh the page
            </TableCell>
          </TableRow>
        )}
        {creators?.map(
          ({
            id,
            name,
            handle,
            picture_uri,
            is_onboarded,
            is_label,
            email,
            created_at,
            releases,
            invited_by_user,
          }) => (
            <TableRow key={id}>
              <TableCell className="max-w-50">
                <Link
                  href={`/${handle}`}
                  target="_blank"
                  className="flex items-center gap-2 hover:underline"
                >
                  <Avatar userId={id} username={handle} src={picture_uri} />
                  <span className="w-fit truncate">{name}</span>
                </Link>
              </TableCell>
              <TableCell className="whitespace-nowrap px-2">
                {is_label ? (
                  <Badge variant="secondary" className="text-brand">
                    Label
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-yellow">
                    Artist
                  </Badge>
                )}
              </TableCell>
              <TableCell className="max-w-50">
                <Link
                  href={`mailto:${email}`}
                  target="_blank"
                  className="block w-fit truncate hover:underline"
                >
                  {email}
                </Link>
              </TableCell>
              <TableCell className="max-w-50">
                <Link
                  href={`/${invited_by_user?.handle}`}
                  target="_blank"
                  className="flex items-center gap-2 hover:underline"
                >
                  {invited_by_user && (
                    <Avatar
                      userId={invited_by_user.id}
                      username={invited_by_user.handle}
                      src={invited_by_user.picture_uri}
                    />
                  )}
                  <span className="w-fit truncate">
                    {invited_by_user?.name}
                  </span>
                </Link>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatTimestamp(created_at)}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Link
                  href={`/dashboard?userId=${id}`}
                  target="_blank"
                  className={cn(
                    "block truncate w-fit",
                    !releases.length && "text-muted-foreground",
                    isCurator ? "cursor-default" : "hover:underline",
                  )}
                >
                  {getStatus(releases, is_onboarded)}
                </Link>
              </TableCell>
            </TableRow>
          ),
        )}
      </TableBody>
      {!isCurator && (
        <TableCaption>
          We&apos;ve invited {creators?.length ?? "⏳"} creator
          {creators?.length && creators?.length > 1 ? "s" : ""} so far
        </TableCaption>
      )}
    </Table>
  );
};
