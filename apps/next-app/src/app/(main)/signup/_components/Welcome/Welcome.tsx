// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { SpinnyLogo } from "@/components/Animated/SpinnyLogo";
import { CustomError } from "@/components/CustomError";

// Hooks
import { usePrivy } from "@privy-io/react-auth";
import { useUser } from "@/store/UserContext";

export const Welcome = () => {
  const { login } = usePrivy();
  const { session, userIsLoading, userError } = useUser();

  const disabled = userIsLoading && !session?.jwt;

  return (
    <div className="flex h-full max-w-125 flex-col items-center justify-center gap-4">
      <SpinnyLogo
        size={150}
        className="mb-4 animate-fade-in-slow opacity-0"
        style={{ animationDelay: "1000ms" }}
      />
      <Heading
        className="animate-fade-in-slow opacity-0"
        style={{ animationDelay: "1600ms" }}
      >
        Welcome to Catalog!
      </Heading>
      <Text
        className="animate-fade-in-slow text-balance text-center opacity-0 sm:leading-8"
        style={{ animationDelay: "2200ms" }}
      >
        We look forward to hearing your music soon.
        <br />
        Accept your invite by logging in below with your invited email.
      </Text>
      <Button
        onClick={login}
        disabled={disabled}
        variant="brand"
        size="sm"
        className="mt-2 animate-fade-in-slow opacity-0"
        style={{
          animationDelay: "3200ms",
          animationDuration: "1000ms",
        }}
      >
        {disabled ? "Loading your account..." : "Accept invite"}
      </Button>
      {userError && (
        <CustomError
          error="We had trouble logging you in, please try again"
          className="w-fit"
        />
      )}
    </div>
  );
};
