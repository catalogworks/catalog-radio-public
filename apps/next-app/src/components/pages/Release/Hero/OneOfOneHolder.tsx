"use client";

// Components
import { InfoItem } from "./InfoItem";

// Utils
import { getMarketplaceProfileUrl } from "@/utils/links";
import { getUserById } from "@/utils/api/users";

// Types
import type { Address } from "viem";
import { useEffect, useState } from "react";

type OneOfOneHolderProps = { id: Address; isMobile?: boolean };

export const OneOfOneHolder = ({ id, isMobile }: OneOfOneHolderProps) => {
  const [displayName, setDisplayName] = useState(id.slice(0, 6));
  const [url, setUrl] = useState(getMarketplaceProfileUrl(id));

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await getUserById(id);
        const { handle } = user || {};
        if (handle) {
          setUrl(getMarketplaceProfileUrl(handle));
          setDisplayName(`@${handle}`);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchUser();
  }, [id]);

  return (
    <InfoItem
      label="1-of-1 holder"
      value={displayName}
      href={url}
      isMobile={isMobile}
      className="col-start-1 row-start-2"
    />
  );
};
