"use client";

// Components
import { Button } from "@/components/ui/Button";
import Image from "next/image";

// Hooks
import { useState } from "react";

// Utils
import { removeFeaturedItem } from "@/utils/admin";
import { toast } from "sonner";

export const RemoveButton = ({ id, jwt }: { id: string; jwt?: string }) => {
  const [removing, setRemoving] = useState(false);

  const handleRemoveClick = async () => {
    if (!jwt) return toast.error("Login to remove a featured item");

    setRemoving(true);
    toast.promise(removeFeaturedItem(id, jwt), {
      loading: "Removing featured item...",
      success: "Removed featured item",
      error: "Failed to remove featured item",
    });
    setRemoving(false);
  };

  return (
    <Button
      variant="icon"
      size="iconSmall"
      onClick={handleRemoveClick}
      disabled={removing}
    >
      <Image
        src="/assets/icons/misc/trash-red.svg"
        alt="Remove featured item"
        width={16}
        height={16}
      />
    </Button>
  );
};
