"use client";

// Components
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/tailwind";

// Hooks
import { useLogin } from "@privy-io/react-auth";
import { useUser } from "@/store/UserContext";
import { useRouter } from "next/navigation";

// Constants
import { EXITED_AUTH_FLOW } from "@/constants/errors";

interface CreateAccountButtonProps {
  useFancyStyles?: boolean;
}

export const CreateAccountButton = ({
  useFancyStyles = false,
}: CreateAccountButtonProps) => {
  const router = useRouter();
  const { user, setUserIsLoading } = useUser();

  const handleClick = () => (user ? router.push("/home") : loginAndRedirect());

  const { login: loginAndRedirect } = useLogin({
    onComplete: ({ wasAlreadyAuthenticated, isNewUser }) => {
      if (!wasAlreadyAuthenticated)
        router.push(isNewUser ? "/signup" : "/home");
    },
    onError: (error) => {
      if (error !== EXITED_AUTH_FLOW) console.error(error);
      setUserIsLoading(false);
    },
  });

  return (
    <Button
      onClick={handleClick}
      variant="brand"
      widthMode={useFancyStyles ? "constrained" : null}
      className={cn(
        useFancyStyles &&
          "hover:ease-[cubic-bezier(0.68,-0.6,0.32,1.6)] !animate-fade-in-slow rounded-2xl px-10 text-lg opacity-0 !transition-transform hover:scale-105",
      )}
      style={{
        ...(useFancyStyles && {
          animationDelay: "3200ms !important",
          transition: "transform 150ms ease-in-out 100ms ease-in-out",
        }),
      }}
    >
      Create account
    </Button>
  );
};
