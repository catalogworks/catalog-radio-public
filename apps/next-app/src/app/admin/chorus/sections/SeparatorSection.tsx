"use client";

// Components
import { Separator } from "@/components/ui/Separator";
import { Heading } from "@/components/ui/Typography";
import { ChorusComponentContainer } from "@/app/admin/chorus/ChorusComponentContainer";
import { Highlight } from "prism-react-renderer";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { useState, type JSX } from "react";

const PrismCodeBlock = ({ code }: { code: string }): JSX.Element => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="relative">
      <Highlight code={code} language="tsx">
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className="my-2 overflow-x-auto rounded-md bg-card p-4 font-mono text-sm">
            <code className={className} style={style}>
              {tokens.map((line, i) => (
                <div
                  key={`line-${i}-${line.map((t) => t.content).join("")}`}
                  {...getLineProps({ line })}
                >
                  {line.map((token, tokenIndex) => (
                    <span
                      key={`${i}-${tokenIndex}-${token.content}`}
                      {...getTokenProps({ token })}
                    />
                  ))}
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
      <Button
        variant="icon"
        size="iconSmall"
        className="absolute right-2 top-4"
        onClick={handleCopy}
      >
        <Image
          alt={isCopied ? "Copied" : "Copy"}
          src={
            isCopied
              ? "/assets/icons/misc/check.svg"
              : "/assets/icons/misc/copy-gray.svg"
          }
          width={20}
          height={20}
        />
      </Button>
    </div>
  );
};

export const SeparatorSection = () => {
  return (
    <section id="separator">
      <Heading as="h2" variant="h3" className="mb-8">
        Separator
      </Heading>
      <div className="flex flex-col gap-8">
        <ChorusComponentContainer>
          <Heading variant="h4">Horizontal</Heading>
          <Separator />
          <PrismCodeBlock code={"<Separator />"} />
        </ChorusComponentContainer>

        <ChorusComponentContainer>
          <Heading variant="h4">Vertical</Heading>
          <Separator orientation="vertical" className="h-40" />
          <PrismCodeBlock
            code={`<Separator orientation="vertical" className="h-40" />`}
          />
        </ChorusComponentContainer>
      </div>
    </section>
  );
};
