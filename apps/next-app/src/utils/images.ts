// Utils
import { getArweaveCdnUri, getFilebaseUrl } from "./links";

type OptimizationOptions = {
  quality?: number;
  width?: number;
  height?: number;
  imageFit?: "cover" | "contain" | "fill" | "none";
  optimizer?: "image";
};

type GetOptimizedImageUriParams = {
  imageUri: string | undefined | null;
  options?: OptimizationOptions;
  isAvatar?: boolean;
};

export const getOptimizedImageUrl = ({
  imageUri,
  options = {},
  isAvatar = false,
}: GetOptimizedImageUriParams) => {
  if (!imageUri) return "";
  if (imageUri.includes("myfilebase.com") || imageUri.startsWith("blob:"))
    return imageUri;
  if (imageUri.startsWith("ipfs://")) return getFilebaseUrl(imageUri);

  const defaultAvatarOptions = {
    quality: 50,
    width: 32,
    height: 32,
  };

  const finalOptions = isAvatar
    ? { ...defaultAvatarOptions, ...options }
    : options;

  const cdnImageUri = getArweaveCdnUri(imageUri);
  const isServedViaArweave =
    new URL(cdnImageUri).host === "arweave-m.b-cdn.net";

  if (isServedViaArweave) finalOptions.optimizer = "image";

  const baseUrl = isServedViaArweave ? cdnImageUri : imageUri;

  const searchParams = new URLSearchParams(
    finalOptions as URLSearchParams,
  ).toString();

  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}${searchParams}`;
};

/**
 * Generates an optimized image url for filebase
 * */
export const getOptimizedFilebaseUrl = (sourceUrl: string, size = 1200) => {
  return `${sourceUrl}?img-width=${size}&img-height=${size}`;
};

export const validateMinimumImageDimensions = (
  file: File,
  minWidth: number,
  minHeight: number,
): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const isValid = img.width >= minWidth && img.height >= minHeight;
        URL.revokeObjectURL(img.src);
        resolve(isValid);
      };

      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error("Failed to load image"));
      };

      img.src = URL.createObjectURL(new Blob([file], { type: file.type }));
    };

    reader.onerror = () => reject(new Error("Failed to read file"));

    reader.readAsArrayBuffer(file);
  });
};
