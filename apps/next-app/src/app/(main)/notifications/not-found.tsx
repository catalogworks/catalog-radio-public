"use client";

// Components
import { Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { TextContainer } from "./_components/TextContainer";

// Hooks
import { useLogin } from "@privy-io/react-auth";

const Notifications404 = () => {
  const { login } = useLogin({
    onComplete: () => {
      setTimeout(() => window.location.replace("/notifications"), 500);
    },
  });

  return (
    <TextContainer>
      <Text>
        <Button variant="textUnderline" onClick={login} className="text-base">
          Log in
        </Button>{" "}
        to view your notifications
      </Text>
    </TextContainer>
  );
};

export default Notifications404;
