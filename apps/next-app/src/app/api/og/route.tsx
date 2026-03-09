// Utils
import { getOptimizedImageUrl } from "@/utils/images";
import { captureException } from "@sentry/nextjs";
import { getFilebaseUrl } from "@/utils/links";
import { ImageResponse } from "next/og";

// Types
import type { NextRequest } from "next/server";

// Constants
import { CATALOG_URL } from "@/constants/links";

export const runtime = "edge";

// Constants for scaling calculations
const BASE_WIDTH = 420;
const ASPECT_RATIO = 223 / 420;

// calculates dimensions and styles based on requested width
const calculateStyles = (width: number, isProfile: boolean) => {
  const height = Math.round(width * ASPECT_RATIO);
  const fontScale = width / BASE_WIDTH;

  return {
    dimensions: { width, height },
    fontSize: {
      profileArtist: Math.round(24 * fontScale),
      title: Math.round(16 * fontScale),
      artist: Math.round(14 * fontScale),
      text: Math.round(12 * fontScale),
    },
    spacing: {
      small: Math.round(1 * fontScale),
      medium: Math.round(6 * fontScale),
    },
    cornerRadius: Math.round(10 * fontScale),
    blurSize: Math.round(14 * fontScale),
    imageHeightDiff: (isProfile ? 105 : 30) * (height / 223),
    squareSize: 3 * fontScale,
  };
};

// Image component for album art or profile picture
const Image = ({
  imageUrl,
  styles,
  isProfile,
}: {
  imageUrl: string;
  styles: ReturnType<typeof calculateStyles>;
  isProfile: boolean;
}) => (
  <img
    src={imageUrl}
    alt="Artwork"
    width={styles.dimensions.height - styles.imageHeightDiff}
    height={styles.dimensions.height - styles.imageHeightDiff}
    style={{
      width: `${styles.dimensions.height - styles.imageHeightDiff}px`,
      height: `${styles.dimensions.height - styles.imageHeightDiff}px`,
      marginLeft: isProfile ? "8%" : "12%",
      borderRadius: isProfile ? "100%" : `${styles.cornerRadius}px`,
      objectFit: "cover",
    }}
  />
);

const Dot = ({
  styles,
}: {
  styles: ReturnType<typeof calculateStyles>;
}) => (
  <div
    style={{
      width: `${styles.squareSize}px`,
      height: `${styles.squareSize}px`,
      marginLeft: `${styles.spacing.small * 4}px`,
      marginRight: `${styles.spacing.small * 4}px`,
      marginTop: "auto",
      marginBottom: "auto",
      backgroundColor: "#A3A3A3",
    }}
  />
);

// Content component for text information
const Content = ({
  title,
  creator,
  handle,
  releaseTitle,
  releaseType,
  trackCount,
  styles,
  isProfile = false,
}: {
  title: string | null;
  creator: string | null;
  handle: string | null;
  releaseTitle: string | null;
  releaseType: string;
  trackCount: number;
  styles: ReturnType<typeof calculateStyles>;
  isProfile?: boolean;
}) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      width: `${styles.dimensions.width * (isProfile ? 0.6 : 0.4)}px`,
      height: isProfile ? "100%" : "90%",
      justifyContent: isProfile ? "center" : "flex-start",
      paddingTop: isProfile ? "0" : "2%",
      marginTop: isProfile ? "auto" : "0",
      marginBottom: isProfile ? "auto" : "0",
      alignItems: "flex-start",
      fontFamily: "'PPNeueMontreal', sans-serif",
    }}
  >
    <h1
      style={{
        fontSize: `${isProfile ? styles.fontSize.profileArtist : styles.fontSize.title}px`,
        color: "white",
        margin: `0 0 ${styles.spacing.small * 0.6}px 0`,
        lineHeight: "1.2",
        maxWidth: "100%",
        fontFamily: "'PPNeueMontreal-Bold', sans-serif",
        wordBreak: "break-word",
        overflowWrap: "break-word",
      }}
    >
      {handle ? creator : title}
    </h1>
    <p
      style={{
        fontSize: `${isProfile ? styles.fontSize.title : styles.fontSize.artist}px`,
        color: "#A3A3A3",
        margin: `0 0 ${styles.spacing.medium * 0.8}px 0`,
        fontFamily: "'PPNeueMontreal-SemiBold', sans-serif",
        wordBreak: "break-word",
        overflowWrap: "break-word",
      }}
    >
      {handle || creator}
    </p>
    <div
      style={{
        display: "flex",
        fontSize: `${styles.fontSize.text}px`,
        color: "#A3A3A3",
        margin: "0",
        fontFamily: "'PPNeueMontreal-Medium', sans-serif",
        wordBreak: "break-word",
        overflowWrap: "break-word",
      }}
    >
      {handle ? (
        ""
      ) : releaseTitle ? (
        <div
          style={{
            wordBreak: "break-word",
            overflowWrap: "break-word",
            display: "flex",
          }}
        >
          From{" "}
          <span
            style={{
              marginLeft: `${styles.spacing.small * 4}px`,
              textDecoration: "underline",
            }}
          >
            {releaseTitle}
          </span>
        </div>
      ) : (
        <>
          <div>{releaseType}</div>
          {trackCount && (
            <>
              <Dot styles={styles} />
              <div>{`${trackCount} track${trackCount === 1 ? "" : "s"}`}</div>
            </>
          )}
        </>
      )}
    </div>
  </div>
);

async function fetchImageAsBase64(url: string, width: number): Promise<string> {
  try {
    // Construct the Next.js image optimization URL
    const encodedUrl = encodeURIComponent(url);
    const optimizedUrl = `${CATALOG_URL}_next/image?url=${encodedUrl}&w=${width}&q=75`;
    const response = await fetch(optimizedUrl, {
      headers: {
        "Cache-Control": "no-cache",
      },
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `Failed to fetch optimized image: ${response.status} ${response.statusText} - ${text}`,
      );
    }
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const type = response.headers.get("content-type") || "image/png";
    return `data:${type};base64,${base64}`;
  } catch (error) {
    throw new Error("Failed to fetch image as base64");
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // Check if we're using base64 encoded params
    const encodedParams = searchParams.get("params");

    let title,
      releaseTitle,
      creator,
      handle,
      imageUrl,
      backgroundUrl,
      releaseType,
      trackCount,
      width;

    if (encodedParams) {
      // Decode the base64 params
      const decodedParams = Buffer.from(encodedParams, "base64").toString();
      const params = JSON.parse(decodedParams);

      // Extract params from the decoded JSON
      title = params.title;
      releaseTitle = params.releaseTitle;
      creator = params.artist;
      handle = params.handle;
      imageUrl = params.image;
      backgroundUrl = params.background;
      releaseType = params.releaseType || "Album";
      trackCount = params.trackCount || 1;
      width = params.width;
    }

    if (!imageUrl) {
      return new Response("Image URL is required", { status: 400 });
    }

    // In Edge Runtime, we need to fetch the fonts from the public URL
    const baseUrl = CATALOG_URL;

    let mediumFont: ArrayBuffer | undefined | null = undefined;
    try {
      mediumFont = await fetch(
        `${baseUrl}/assets/fonts/NeueMontreal/PPNeueMontreal-Medium.ttf`,
      ).then((res) => {
        if (!res.ok) {
          console.error(`Failed to load font: ${res.status} ${res.statusText}`);
          return null;
        }
        return res.arrayBuffer();
      });
    } catch (e) {
      // falls back on system font
    }

    // Calculate responsive dimensions
    const isProfile = !!handle;
    const styles = calculateStyles(width, isProfile);

    // Get optimized image URL
    // Note: satori (which ImageResponse uses) can't determine the image type for filebase in prod,
    // so we first convert to base64 (for isProfile=true)
    const optimizedImageUrl = isProfile
      ? await fetchImageAsBase64(getFilebaseUrl(imageUrl), 750)
      : getOptimizedImageUrl({
          imageUri: decodeURIComponent(imageUrl),
          options: {
            width: styles.dimensions.height,
            height: styles.dimensions.height,
          },
        });

    const optimizedBackgroundUrl = isProfile
      ? await fetchImageAsBase64(getFilebaseUrl(backgroundUrl || imageUrl), 750)
      : getOptimizedImageUrl({
          imageUri: decodeURIComponent(backgroundUrl || imageUrl),
          options: {
            width: styles.dimensions.width,
            height: styles.dimensions.width,
          },
        });

    // Note: we don't have access to tailwind so all styling needs to be done via manual style props
    return new ImageResponse(
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: "black",
          position: "relative",
          overflow: "hidden",
          fontFamily: "'PPNeueMontreal', sans-serif",
        }}
      >
        {/* Background blurred image */}
        <div
          style={{
            position: "absolute",
            top: "0",
            left: "0",
            right: "0",
            bottom: "0",
            backgroundImage: `url(${optimizedBackgroundUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "0% -45%",
            filter: `blur(${styles.blurSize}px) brightness(0.5)`,
            transform: "scale(1.0)",
          }}
        />

        {/* Content container */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0",
            width: "100%",
            height: "100%",
            zIndex: "10",
          }}
        >
          {/* Order components based on whether it's a profile or album */}
          {isProfile ? (
            <>
              {/* For profiles, image comes first */}
              <div style={{ paddingLeft: "1%", display: "flex" }}>
                <Image
                  imageUrl={optimizedImageUrl}
                  styles={styles}
                  isProfile={isProfile}
                />
              </div>
              <Content
                title={title}
                creator={creator}
                handle={handle}
                releaseTitle={releaseTitle}
                releaseType={releaseType}
                trackCount={trackCount}
                styles={styles}
                isProfile={isProfile}
              />
            </>
          ) : (
            <>
              {/* For albums, content comes first */}
              <div style={{ paddingLeft: "3%", display: "flex" }}>
                <Content
                  title={title}
                  creator={creator}
                  handle={handle}
                  releaseTitle={releaseTitle}
                  releaseType={releaseType}
                  trackCount={trackCount}
                  styles={styles}
                  isProfile={isProfile}
                />
              </div>
              <div
                style={{
                  marginRight: `${styles.imageHeightDiff / 2}px`,
                  display: "flex",
                }}
              >
                <Image
                  imageUrl={optimizedImageUrl}
                  styles={styles}
                  isProfile={isProfile}
                />
              </div>
            </>
          )}
        </div>
      </div>,
      {
        ...styles.dimensions,
        fonts: mediumFont
          ? [
              {
                name: "PPNeueMontreal-Medium",
                data: mediumFont as ArrayBuffer,
              },
            ].filter(Boolean)
          : [],
      },
    );
  } catch (e) {
    captureException(e);
    console.error("Error generating share image:", e);
    return new Response("Failed to generate image", { status: 500 });
  }
}
