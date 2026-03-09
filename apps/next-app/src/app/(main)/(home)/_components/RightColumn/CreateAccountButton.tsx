"use client";

// Components
import { Button } from "@/components/ui/Button";

// Hooks
import { usePrivyLogin } from "@/hooks/usePrivyLogin";

export const CreateAccountButton = () => {
  const { login } = usePrivyLogin();
  return (
    <Button onClick={login} variant="textUnderlineSecondary">
      Create an account
    </Button>
  );
};
