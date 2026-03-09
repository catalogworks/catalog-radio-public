// Types
import type { ISession } from "@/utils/api/session";

// Contexts
import { MusicPlayerProvider } from "./MusicPlayerContext";
import { ReferralProvider } from "./ReferralContext";
import { PaletteProvider } from "./PaletteContext";
import { UserProvider } from "./UserContext";

type StoreProps = {
  session?: ISession | null;
  children: React.ReactNode;
};

export const Store = ({ session, children }: StoreProps) => {
  return (
    <UserProvider session={session}>
      <ReferralProvider>
        <MusicPlayerProvider>
          <PaletteProvider>{children}</PaletteProvider>
        </MusicPlayerProvider>
      </ReferralProvider>
    </UserProvider>
  );
};
