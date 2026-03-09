"use client";

// Components
import { LazyMotion, domAnimation, type Variants } from "motion/react";
import { SimpleMarquee } from "@/components/fancy/SimpleMarquee";
import { MarqueeItem } from "./MarqueeItem";
import * as m from "motion/react-m";

// Hooks
import { useCallback, useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// Utils
import { getOptimizedFilebaseUrl, getOptimizedImageUrl } from "@/utils/images";
import { getRecordPath } from "@/utils/selectors/record";
import { makeGqlRequest } from "@/utils/requests";
import { getArweaveUri } from "@/utils/links";

// Types
import {
  GetArtworkForAboutPageDocument,
  type GetArtworkForAboutPageQuery,
} from "@/gql/types/__generated__/hasura/graphql";
import type { UUID } from "@/types/misc";
import type { RecordWithPath } from "@/types/selectors";

const ROWS = 3;
const ITEMS_PER_ROW = 8;
const QUERY_LIMIT = ROWS * ITEMS_PER_ROW;

// Entrance animation variants for smooth loading
const containerVariants: Variants = {
  hidden: { opacity: 1 }, // Container always visible to allow image loading
  initial: {
    opacity: 1,
    transition: {
      staggerChildren: 0.35, // Visible cascade - 350ms between rows
      ease: "easeOut",
    },
  },
};

const rowVariants: Variants = {
  hidden: { opacity: 0 }, // Start with opacity 0 so images can load invisibly
  initial: {
    opacity: 1,
    transition: {
      duration: 1.2, // Longer, more elegant fade-in
      ease: "easeOut",
    },
  },
};

const MARQUEE_PROPS = {
  className: "w-full",
  baseVelocity: 0.5,
  repeat: 2,
  scrollSpringConfig: { damping: 50, stiffness: 400 },
  slowDownFactor: 0.2,
  slowdownOnHover: true,
  slowDownSpringConfig: { damping: 60, stiffness: 300 },
  scrollAwareDirection: true,
  useScrollVelocity: true,
};

const MARQUEE_ITEM_SHADOW: "on" | "off" = "on";

type MarqueeRecord = NonNullable<
  NonNullable<GetArtworkForAboutPageQuery["catalog_selects"]>[0]
>;

const GhostRow = () => (
  <div className="relative mx-2 flex h-50 w-50 transform-gpu flex-col overflow-hidden sm:mx-3 sm:h-100 sm:w-100 md:mx-4" />
);

export type MarqueeItemType = {
  id: UUID;
  title: string;
  artworkSrc: string;
  path: string;
  creator: {
    name: string;
    handle: string;
  };
  displayedCollaborators: {
    id: UUID;
    name: string;
  }[];
  artworkHeight?: number;
  artworkWidth?: number;
};

const extractArtworkUri = (selectedRecord: MarqueeRecord): string | null => {
  if (selectedRecord?.release?.artwork_uri) {
    return getArweaveUri(selectedRecord.release.artwork_uri);
  }

  if (selectedRecord?.track) {
    return (
      getArweaveUri(selectedRecord.track.arweave_tx_id_artwork) ??
      getOptimizedFilebaseUrl(
        selectedRecord.track.ipfs_hash_lossy_artwork ?? "",
      )
    );
  }

  return null;
};

const createMarqueeItem = (select: MarqueeRecord): MarqueeItemType | null => {
  if (!select.id || (!select.release && !select.track)) return null;

  const artworkUri = extractArtworkUri(select);
  if (!artworkUri) return null;

  const artworkHeight = 500;
  const artworkWidth = 500;
  const artworkSrc = getOptimizedImageUrl({
    imageUri: artworkUri,
    options: { width: 500, height: 500 },
  });

  return {
    id: select.id,
    title: select.release?.title ?? select.track?.title ?? "",
    artworkSrc,
    artworkHeight,
    artworkWidth,
    path: getRecordPath(select as RecordWithPath),
    creator: select.release?.creator ??
      select.track?.artist ?? { name: "TKTKTK", handle: "TKTKTK" },
    displayedCollaborators:
      select.release?.release_collaborators.map(({ id, user }) => ({
        id,
        name: user.name,
      })) ??
      select.track?.collaborators.map(({ id, user }) => ({
        id,
        name: user.name,
      })) ??
      [],
  };
};

const getArtworkForAboutPage = async (): Promise<MarqueeItemType[]> => {
  const res = await makeGqlRequest({
    operation: GetArtworkForAboutPageDocument,
    vars: { limit: QUERY_LIMIT },
  });

  const selects = res.data
    ?.catalog_selects as GetArtworkForAboutPageQuery["catalog_selects"];
  if (!selects?.length) return [];

  const artworkItems = selects
    .map(createMarqueeItem)
    .filter((item): item is MarqueeItemType => item !== null);

  // Ensure we have enough items for all rows by cycling through available items
  const totalNeeded = ROWS * ITEMS_PER_ROW;
  if (artworkItems.length === 0) return [];

  const filledItems: MarqueeItemType[] = [];
  for (let i = 0; i < totalNeeded; i++) {
    const item = artworkItems[i % artworkItems.length];
    filledItems.push({
      ...item,
      id: `${item?.id}-fill-${i}`, // Ensure unique IDs when cycling
    });
  }

  return filledItems;
};

export const InteractiveMarquee = () => {
  const [items, setItems] = useState<MarqueeItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState(new Set<string>());
  const [container, setContainer] = useState<HTMLElement | null>(null);

  const isMobile = !useMediaQuery();

  // Detect screen sizes for different MacBook and monitor configurations
  // 14" MacBook Pro: ~1512x982 viewport - show 2 rows
  const breakpoint = useMediaQuery("(max-height: 1000px)");

  // Determine number of visible rows based on screen size
  const visibleRows = isMobile ? 3 : breakpoint ? 2 : 3;

  // Dynamic translateZ calculation
  const updateTranslateZ = useCallback(() => {
    const viewportHeight = window.innerHeight;

    if (isMobile) {
      // Mobile-specific calculation: lower translateZ values for proper positioning
      const mobileTranslateZ = Math.max(300, Math.min(600, 775 * 0.6));
      document.documentElement.style.setProperty(
        "--marquee-translate-z",
        `${mobileTranslateZ}px`,
      );
    } else {
      // Desktop calculation: Base calculation: 775px works well for ~1080px height (16-inch MacBook)
      // For smaller screens, we need higher values to push marquee up
      const baseHeight = 1080; // 16-inch MacBook viewport height
      const baseTranslateZ = 775;

      // Calculate scaling factor - smaller screens get higher values
      const scaleFactor = baseHeight / viewportHeight;
      const translateZ = Math.round(baseTranslateZ * scaleFactor);

      // Set reasonable bounds
      const minTranslateZ = 600; // Don't go too low
      const maxTranslateZ = 1200; // Don't go too high
      const finalTranslateZ = Math.max(
        minTranslateZ,
        Math.min(maxTranslateZ, translateZ),
      );

      document.documentElement.style.setProperty(
        "--marquee-translate-z",
        `${finalTranslateZ}px`,
      );
    }
  }, [isMobile]);

  useEffect(() => {
    const fetchItems = async () => {
      const items = await getArtworkForAboutPage();
      setItems(items);
      setLoading(false);
    };

    fetchItems();
  }, []);

  const handleImageLoad = (imageUrl: string) => {
    setLoadedImages((prev) => new Set(prev).add(imageUrl));
  };

  // Fallback to ensure marquee loads even if image detection fails
  useEffect(() => {
    if (!loading && items.length) {
      const fallbackTimer = setTimeout(() => {
        setLoadedImages((prev) => new Set(prev).add("fallback"));
      }, 5000); // wait 5s before forcing animation fade in (w/o critical images having been loaded)

      return () => clearTimeout(fallbackTimer);
    }
  }, [loading, items.length]);

  const itemsPerRow = ITEMS_PER_ROW;
  // Reverse the order: most recent records start in bottom row and descend upward
  const firstRow = items.slice(itemsPerRow * 2); // Top row gets oldest records
  const secondRow = items.slice(itemsPerRow * 1, itemsPerRow * 2);
  const thirdRow = items.slice(0, itemsPerRow);

  const widthBreakpoint = useMediaQuery("(max-width: 1500px)");
  const visibleImagesPerRow = widthBreakpoint ? 5 : 6;

  // Wait for first few images to load for stable layout
  const criticalImagesLoaded =
    loadedImages.size >= visibleRows * visibleImagesPerRow ||
    loadedImages.has("fallback");
  const animationReady = !loading && items.length && criticalImagesLoaded;

  useEffect(() => {
    // Set initial translateZ value
    updateTranslateZ();

    // Add resize listener for responsive behavior
    const handleResize = () => {
      updateTranslateZ();
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [updateTranslateZ]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div
        ref={(node) => setContainer(node)}
        className="absolute inset-0 mx-auto flex h-screen w-screen flex-col items-center justify-start overflow-hidden pt-20 sm:justify-center sm:pt-0"
      >
        {container && (
          <m.div
            className="z-20 flex h-3/4 w-[200%] flex-col items-center justify-center space-y-2 sm:h-full sm:space-y-3 md:space-y-4"
            style={{
              transform:
                "rotateX(45deg) rotateY(-20deg) rotateZ(30deg) translateZ(var(--marquee-translate-z))",
              willChange: "transform",
            }}
            variants={containerVariants}
            initial="hidden"
            animate={animationReady ? "initial" : "hidden"}
          >
            <m.div variants={rowVariants}>
              <GhostRow />
            </m.div>
            <m.div variants={rowVariants}>
              {visibleRows >= 3 ? (
                <SimpleMarquee {...MARQUEE_PROPS} direction="left">
                  {firstRow.map((item) => (
                    <MarqueeItem
                      key={item.id}
                      item={item}
                      isMobile={isMobile}
                      onImageLoad={handleImageLoad}
                      shadow={MARQUEE_ITEM_SHADOW}
                    />
                  ))}
                </SimpleMarquee>
              ) : (
                <GhostRow />
              )}
            </m.div>
            <m.div variants={rowVariants}>
              {visibleRows >= 2 ? (
                <SimpleMarquee {...MARQUEE_PROPS} direction="right">
                  {secondRow.map((item) => (
                    <MarqueeItem
                      key={item.id}
                      item={item}
                      isMobile={isMobile}
                      onImageLoad={handleImageLoad}
                      shadow={MARQUEE_ITEM_SHADOW}
                    />
                  ))}
                </SimpleMarquee>
              ) : (
                <GhostRow />
              )}
            </m.div>
            <m.div variants={rowVariants}>
              <SimpleMarquee
                {...MARQUEE_PROPS}
                direction="left"
                className="translate-x-[15%] transform"
              >
                {thirdRow.map((item) => (
                  <MarqueeItem
                    key={item.id}
                    item={item}
                    isMobile={isMobile}
                    onImageLoad={handleImageLoad}
                    shadow={MARQUEE_ITEM_SHADOW}
                  />
                ))}
              </SimpleMarquee>
            </m.div>
          </m.div>
        )}
      </div>
    </LazyMotion>
  );
};
