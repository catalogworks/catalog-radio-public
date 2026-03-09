// Components
import { Avatar } from "@/components/Avatar/Avatar";
import { Text } from "@/components/ui/Typography";

// Utils
import { generateRandomEthereumAddress } from "@/utils/user";

// Hooks
import { useMemo } from "react";

// Types
import type { Split } from "@/constants/forms/upload/splits";

type SplitRecipientInfoProps = {
  splitRecipient: Split;
  showAvatar: boolean;
};

export const SplitRecipientInfo = ({
  splitRecipient,
  showAvatar,
}: SplitRecipientInfoProps) => {
  const { id, name, pictureUri, email } = splitRecipient;

  // prevents error when artist.id is a UUID, useMemo() prevents re-rendering
  const userId = useMemo(
    () => (id.startsWith("0x") ? id : generateRandomEthereumAddress()),
    [id],
  );

  return (
    <div className="flex w-full items-center gap-3 overflow-hidden">
      {showAvatar && (
        <Avatar
          userId={userId}
          username={name}
          src={pictureUri}
          className="h-8 w-8 flex-shrink-0"
        />
      )}
      <div className="flex w-full items-center gap-1.5 overflow-hidden">
        <Text variant="textEmphasis" className="truncate">
          {name?.startsWith("0x") && email && email !== "" ? email : name}
        </Text>
      </div>
    </div>
  );
};
