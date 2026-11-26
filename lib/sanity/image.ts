import "server-only";

import { createImageUrlBuilder } from "@sanity/image-url";
import type { ContentImage } from "@/lib/content/types";
import { sanityClient } from "@/lib/sanity/client";

export type SanityImageValue = {
  asset?: { _ref?: string; _type?: string };
  alt?: string;
  hotspot?: unknown;
  crop?: unknown;
} | null;

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function toContentImage(
  value: SanityImageValue | undefined,
  fallbackAlt: string,
  width = 1800,
): ContentImage | undefined {
  if (!value?.asset?._ref || !builder) return undefined;

  const src = builder
    .image(value)
    .width(width)
    .auto("format")
    .quality(82)
    .fit("max")
    .url();

  return {
    src,
    alt: value.alt?.trim() || fallbackAlt,
  };
}

export function toContentImages(
  values: SanityImageValue[] | null | undefined,
  fallbackAlt: string,
): ContentImage[] {
  return (values ?? [])
    .map((value, index) => toContentImage(value, `${fallbackAlt}${index > 0 ? `, view ${index + 1}` : ""}`))
    .filter((value): value is ContentImage => Boolean(value));
}
