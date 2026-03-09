// Components
import { Button } from "@/components/ui/Button";

export const SaveButton = ({ disabled }: { disabled: boolean }) => (
  <Button type="submit" disabled={disabled}>
    {disabled ? "Saving..." : "Save"}
  </Button>
);
