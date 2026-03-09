// Types
import type { WithContext, Thing } from "schema-dts";

type JsonLdProps<T extends Thing> = { data: WithContext<T> };

export const JsonLd = <T extends Thing>({ data }: JsonLdProps<T>) => (
  <script
    type="application/ld+json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: this TS warning can be safely ignored
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
  />
);
