// Components
import { Heading, Text } from "@/components/ui/Typography";
import { ChorusComponentContainer } from "@/app/admin/chorus/ChorusComponentContainer";

import type { JSX } from "react";

export const ColorsSection = (): JSX.Element => {
  return (
    <section id="colors">
      <Heading as="h2" variant="h3" className="mb-8">
        Colors
      </Heading>
      <ChorusComponentContainer>
        <div className="flex w-full max-w-150 flex-col gap-6 rounded-xl p-4">
          {[
            { bg: "primary", label: "Primary" },
            { bg: "primary-foreground", label: "Primary Foreground" },
            { bg: "primary-hover", label: "Primary Hover" },
            { bg: "primary-active", label: "Primary Active" },
            { bg: "secondary", label: "Secondary" },
            { bg: "secondary-foreground", label: "Secondary Foreground" },
            { bg: "secondary-hover", label: "Secondary Hover" },
            { bg: "secondary-active", label: "Secondary Active" },
            { bg: "background", label: "Background" },
            { bg: "foreground", label: "Foreground" },
            { bg: "destructive", label: "Destructive" },
            {
              bg: "destructive-foreground",
              label: "Destructive Foreground",
            },
            { bg: "muted", label: "Muted" },
            { bg: "muted-foreground", label: "Muted Foreground" },
            { bg: "accent", label: "Accent" },
            { bg: "accent-foreground", label: "Accent Foreground" },
            { bg: "input", label: "Input" },
            { bg: "border", label: "Border" },
            { bg: "popover", label: "Popover" },
            { bg: "popover-foreground", label: "Popover Foreground" },
            { bg: "card", label: "Card" },
            { bg: "card-foreground", label: "Card Foreground" },
            { bg: "ring", label: "Ring" },
            { bg: "brand", label: "Brand" },
          ].map(({ bg, label }) => (
            <div key={bg} className="flex items-center gap-6">
              <div
                className="h-18 w-18 rounded-xl"
                style={{ backgroundColor: `var(--${bg})` }}
              />
              <Text>{label}</Text>
            </div>
          ))}
        </div>
      </ChorusComponentContainer>
    </section>
  );
};
