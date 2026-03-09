// Components
import { Text } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import { ResultContainer } from "./components/ResultContainer";

// Types
import type { UserHit } from "@catalogworks/search-utils/hits";
import { SearchResultIndexUid } from "@/types/search";
const { USER } = SearchResultIndexUid;

type UserResultProps = { hit: UserHit; onSelect: () => void };

export const UserResult = ({ hit, onSelect }: UserResultProps) => (
  <ResultContainer result={hit} indexName={USER} onSelect={onSelect}>
    <Avatar
      userId={hit.id}
      username={hit.handle}
      src={hit.picture_uri}
      size="smmd"
    />
    <div className="flex flex-col">
      <Text className="line-clamp-1">{hit.name}</Text>
      <Text
        variant="textSmall"
        className="text-[var(--palette-muted-foreground)]"
      >
        @{hit.handle}
      </Text>
    </div>
  </ResultContainer>
);
