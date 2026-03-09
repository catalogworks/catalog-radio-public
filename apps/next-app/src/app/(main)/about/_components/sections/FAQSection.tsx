"use client";

// Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Heading, Text } from "@/components/ui/Typography";
import Link from "next/link";
import { Avatar } from "@/components/Avatar/Avatar";

// Constants
import { TEAM_FAQ } from "@/constants/about";

const FAQ_DATA = [
  {
    question: "Who works on Catalog?",
    answer:
      "Catalog is a small team based in NY and SF, each with our own musical pursuits. We work on creating new ways for artists to earn from their music on the internet.",
  },
  {
    question: "How does Catalog make money?",
    answer:
      "This version of Catalog doesn't make money yet.\n\nWe want to make sure we're putting something useful into your hands first, and approach monetization in a way that adapts to how people use the product. Transaction fees make an impact only when a lot of people are using what we've built.\n\nWe won't run ads or sell your data, and our path to sustainability will always be artist aligned. That might look like a small fee on certain kinds of sales, optional subscription tiers, or something entirely different. Catalog is venture backed, which gives us runway to focus on product and community first. We'll always be transparent about how we sustain Catalog.",
  },
  {
    question: "How do splits work?",
    answer:
      "Splits allow you to easily share earnings with anyone in the world. Forget complex accounting and manual payouts. On Catalog, everyone receives their portion of revenue the moment a sale occurs. ",
  },
  {
    question: "What are referral rewards?",
    answer:
      "Music spreads best through people. Referral rewards create an incentive to share and support music on Catalog by giving fans a cut when they help others find and support music.\n\nWhen someone buys or shares a track or release with referral rewards enabled and it leads to another sale, they earn 10% of the purchase. This is an optional account-wide setting for artists and labels, and it works automatically as people lead each other to collect music.",
  },
];

const TeamLinks = () => (
  <div className="flex gap-2">
    {TEAM_FAQ.map(({ userId, handle, avatarUri }) => (
      <Link key={handle} href={`/${handle}`} target="_blank" passHref>
        <Avatar userId={userId} username={handle} size="ssm" src={avatarUri} />
      </Link>
    ))}
  </div>
);

export const FAQSection = () => (
  <section className="w-full px-4 sm:w-150 sm:px-10">
    <div className="mb-6 text-center">
      <Heading as="h2" variant="h5" className="font-medium text-foreground-dim">
        Common questions
      </Heading>
    </div>
    <Accordion type="single" collapsible className="space-y-2">
      {FAQ_DATA.map(({ question, answer }, i) => (
        <AccordionItem
          key={question}
          value={`item-${i}`}
          className="rounded-2xl border-none bg-background px-6 py-1"
        >
          <AccordionTrigger className="text-left text-base text-foreground-dim hover:no-underline">
            {question}
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4">
            {question === "Who works on Catalog?" && <TeamLinks />}
            <Text
              variant="text"
              className="whitespace-pre-wrap text-pretty font-[450] leading-relaxed text-foreground-dim"
            >
              {answer}
            </Text>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </section>
);
