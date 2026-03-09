"use client";

// Components
import { Heading, Text } from "@/components/ui/Typography";
import { Avatar } from "@/components/Avatar/Avatar";
import { ChorusComponentContainer } from "@/app/admin/chorus/ChorusComponentContainer";
import { PrismCodeBlock } from "@/app/admin/chorus/PrismCodeBlock";

// Constants
import { AVATAR_SIZE_MAP, type AvatarSize } from "@/constants/ui";

// Types
import type { JSX } from "react";

const USER_ID = "0xa8d2004b9d2bc6642b49957a094cc45ffdbf6638";
const AVATAR_SRC =
  "https://catalog.myfilebase.com/ipfs/QmXYRrWGNYbzLFc7fFxKswKoNQCeFskWJT6fNm9DgCvwyk";

type AvatarDisplayProps = { size: AvatarSize; src?: string };

const AvatarDisplay = ({ size, src }: AvatarDisplayProps): JSX.Element => (
  <div className="flex flex-col items-center gap-3">
    <Avatar userId={USER_ID} username="EPROM" src={src} size={size} />
    <Text variant="caption">{size}</Text>
  </div>
);

export const AvatarSection = (): JSX.Element => {
  const sizes = Object.keys(AVATAR_SIZE_MAP).reverse() as AvatarSize[];

  return (
    <section id="avatar">
      <Heading as="h2" variant="h3" className="mb-8">
        Avatar
      </Heading>
      <div className="flex flex-col gap-8">
        {/* Component Usage */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Usage
          </Heading>
          <div className="flex w-full items-end gap-12">
            {sizes.map((size) => (
              <AvatarDisplay key={size} size={size} src={AVATAR_SRC} />
            ))}
          </div>
          <PrismCodeBlock
            code={`<Avatar userId={USER_ID} username="EPROM" size="lg" src={AVATAR_SRC} />`}
          />
        </ChorusComponentContainer>

        {/* Gradient Fallback */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Gradient Fallback
          </Heading>
          <div className="flex w-full items-end gap-12">
            {sizes.map((size) => (
              <AvatarDisplay key={size} size={size} />
            ))}
          </div>
          <PrismCodeBlock
            code={`// When no src is provided, a deterministic gradient is generated
<Avatar 
  userId="0xa8d2004b9d2bc6642b49957a094cc45ffdbf6638"
  username="EPROM"
  size="lg"
/>`}
          />
        </ChorusComponentContainer>
      </div>
    </section>
  );
};
