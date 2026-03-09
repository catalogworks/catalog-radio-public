// Components
import { Text } from "@/components/ui/Typography";
import Link from "next/link";

// Hooks
import { useUser } from "@/store/UserContext";

// Constants
import { ProfileNavigationTabs } from "@/types/profile";
const { RELEASES, COLLECTION } = ProfileNavigationTabs;

type EmptyGridProps = {
  tab: ProfileNavigationTabs;
  isOwner: boolean;
  isLabel?: boolean;
};

export const EmptyGrid = ({
  tab,
  isOwner,
  isLabel = false,
}: EmptyGridProps) => {
  const { user } = useUser();

  if (tab === RELEASES) {
    return (
      <div
        data-nosnippet
        className="mt-2 flex h-64 items-center justify-center rounded-xl border border-border px-5 text-center sm:px-0"
      >
        <Text>
          {isOwner
            ? "You don't have any music uploaded yet."
            : `This ${isLabel ? "label" : "artist"} hasn't uploaded any music yet.`}
          <br />
          {isOwner && user?.is_c2_artist ? (
            <Link href="/upload" className="underline">
              Ready to upload?
            </Link>
          ) : (
            <>
              In the meantime,&nbsp;
              <Link href="/home" className="underline">
                find something you love
              </Link>
              .
            </>
          )}
        </Text>
      </div>
    );
  }
  if (tab === COLLECTION) {
    return (
      <div
        data-nosnippet
        className="mt-2 flex h-64 flex-col items-center justify-center rounded-xl border border-border"
      >
        <Text>
          {isOwner
            ? "Nothing in your collection yet?"
            : "Nothing to see here yet!"}
        </Text>
        <Link href="/home">
          <Text className="underline">Find something you love</Text>
        </Link>
      </div>
    );
  }
};
