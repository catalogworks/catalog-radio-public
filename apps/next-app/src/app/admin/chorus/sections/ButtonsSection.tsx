"use client";

// Components
import { Separator } from "@/components/ui/Separator";
import { Heading } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import Image from "next/image";
import { ChorusComponentContainer } from "@/app/admin/chorus/ChorusComponentContainer";
import { PrismCodeBlock } from "@/app/admin/chorus/PrismCodeBlock";

export const ButtonsSection = () => {
  return (
    <section>
      <Heading as="h2" variant="h3" className="mb-8">
        Buttons
      </Heading>
      <div className="flex flex-col gap-8">
        {/* Default Button Section */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Default
          </Heading>
          <Button widthMode="constrained">Default</Button>
          <PrismCodeBlock
            code={`<Button widthMode="constrained">Default</Button>`}
          />
        </ChorusComponentContainer>

        {/* Default Size Buttons */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Main Buttons
          </Heading>
          <div className="flex gap-4">
            <Button variant="secondary" widthMode="constrained">
              Secondary
            </Button>
            <Button variant="destructive" widthMode="constrained">
              Destructive
            </Button>
            <Button variant="outline" widthMode="constrained">
              Outline
            </Button>
            <Button variant="outlineSecondary" widthMode="constrained">
              Outline Secondary
            </Button>
            <Button variant="brand" widthMode="constrained">
              Brand
            </Button>
          </div>
          <PrismCodeBlock
            code={`// Width mode defaults to full, which will take up the width of the parent container. 
// Buttons here use widthMode="constrained" for demonstration purposes.
              
<Button variant="secondary" widthMode="constrained">Secondary</Button>
<Button variant="destructive" widthMode="constrained">Destructive</Button>
<Button variant="outline" widthMode="constrained">Outline</Button>
<Button variant="outlineSecondary" widthMode="constrained">Outline Secondary</Button>
<Button variant="brand" widthMode="constrained">Brand</Button>`}
          />
        </ChorusComponentContainer>

        {/* Small Size Buttons */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Main Buttons (small)
          </Heading>
          <div className="flex gap-4">
            <Button size="sm">Primary</Button>
            <Button variant="secondary" size="sm">
              Secondary
            </Button>
            <Button variant="destructive" size="sm">
              Destructive
            </Button>
            <Button variant="outline" size="sm">
              Outline
            </Button>
            <Button variant="outlineSecondary" size="sm">
              Outline Secondary
            </Button>
            <Button variant="brand" size="sm">
              Brand
            </Button>
          </div>
          <PrismCodeBlock
            code={`<Button size="sm">Primary</Button>
<Button variant="secondary" size="sm">Secondary</Button>
<Button variant="destructive" size="sm">Destructive</Button>
<Button variant="outline" size="sm">Outline</Button>
<Button variant="outlineSecondary" size="sm">Outline Secondary</Button>
<Button variant="brand" size="sm">Brand</Button>`}
          />
        </ChorusComponentContainer>

        {/* Icon Buttons Section */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Icon Buttons
          </Heading>
          <div className="flex gap-4">
            <Button variant="icon">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={24}
                height={24}
              />
            </Button>
            <Button variant="iconOutline">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={24}
                height={24}
              />
            </Button>
            <Button variant="iconOutlineSecondary">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={24}
                height={24}
              />
            </Button>
            <Button variant="iconGhost">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={24}
                height={24}
              />
            </Button>
            <Button variant="iconCircle">
              <Image
                alt="Add a profile picture"
                src="/assets/icons/misc/add.svg"
                width={12}
                height={12}
              />
            </Button>
            <Separator orientation="vertical" className="h-11" />
            <Button variant="icon" size="iconSmall">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={20}
                height={20}
              />
            </Button>
            <Button variant="icon" size="iconXtraSmall">
              <Image
                alt="Download"
                src="/assets/icons/misc/download.svg"
                width={20}
                height={20}
              />
            </Button>
          </div>
          <PrismCodeBlock
            code={`<Button variant="icon">...</Button>
<Button variant="iconOutline">...</Button>
<Button variant="iconOutlineSecondary">...</Button>
<Button variant="iconGhost">...</Button>
<Button variant="iconCircle">...</Button>

<Button variant="icon" size="iconSmall">...</Button>
<Button variant="icon" size="iconXtraSmall">...</Button>`}
          />
        </ChorusComponentContainer>

        {/* Text Button Section */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Text Buttons
          </Heading>
          <div className="flex items-center gap-4">
            <Button variant="text">text button</Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="textSecondary">secondary text button</Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="textUnderline">underline text button</Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="textUnderlineSecondary">
              secondary underline text button
            </Button>
          </div>
          <PrismCodeBlock
            code={`<Button variant="text">...</Button>
<Button variant="textSecondary">...</Button>
<Button variant="textUnderline">...</Button>
<Button variant="textUnderlineSecondary">...</Button>`}
          />
        </ChorusComponentContainer>

        {/* Dropdown Trigger Button Section */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Dropdown Trigger Button
          </Heading>
          <Button variant="primaryDropdownTrigger" widthMode="constrained">
            Dropdown Trigger
          </Button>
          <PrismCodeBlock
            code={`<Button variant="primaryDropdownTrigger" widthMode="constrained">...</Button>`}
          />
        </ChorusComponentContainer>
      </div>
    </section>
  );
};
