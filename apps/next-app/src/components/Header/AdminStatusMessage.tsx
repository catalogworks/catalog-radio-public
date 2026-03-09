// Components
import { Text } from "../ui/Typography";
import { X } from "lucide-react";

// Hooks
import { useState } from "react";

// Types
import type { AdminStatusMessageType } from "@/types/status";

type AdminStatusMessageProps = { statusMessage: AdminStatusMessageType };

export const AdminStatusMessage = ({
  statusMessage,
}: AdminStatusMessageProps) => {
  const [isStatusVisible, setIsStatusVisible] = useState(true);

  const handleClose = () => setIsStatusVisible(false);

  if (!isStatusVisible) return null;

  return (
    <StatusMessage message={statusMessage.message} closeHandler={handleClose} />
  );
};

type StatusMessageProps = { message: string; closeHandler: () => void };

const StatusMessage = ({ message, closeHandler }: StatusMessageProps) => {
  return (
    <div className="absolute left-1/2 flex w-full max-w-[calc(100%-1rem)] -translate-x-1/2 transform items-center justify-between rounded bg-brand py-2 pl-4 sm:max-w-min sm:rounded-full sm:pl-8">
      <Text
        variant="textTinyEmphasis"
        className="mr-4 whitespace-nowrap text-primary-foreground"
      >
        {message}
      </Text>
      <button type="button" onClick={closeHandler}>
        <X
          color="#0A0A0A"
          className="duration-[8s] hover:duration-[30s] mr-4 transition ease-in will-change-transform hover:rotate-[3600deg]"
        />
        <span className="sr-only">Close</span>
      </button>
    </div>
  );
};
