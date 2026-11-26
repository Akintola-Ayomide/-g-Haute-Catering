/**
 * Seeds a Sanity dataset with the clearly-labelled local demo content.
 *
 * This is a one-off bootstrap for a new CMS project. It is never called by the
 * public site. Once seeded, editors own the content in Sanity Studio.
 *
 * Requires: NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and
 * SANITY_API_WRITE_TOKEN (a token with write access, kept server-side only).
 */
import { loadEnvConfig } from "@next/env";
import { createClient } from "@sanity/client";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { DEMO_CONTENT } from "../lib/content/demo";
import type { ContentImage } from "../lib/content/types";

loadEnvConfig(process.cwd());

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-01-01";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  throw new Error(
    "Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN before running the Sanity seed.",
  );
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
  perspective: "raw",
});

const assetCache = new Map<string, string>();

function allImages(): ContentImage[] {
  const { settings, categories, menuItems, services, packages, gallery } = DEMO_CONTENT;
  return [
    ...(settings.logo ? [settings.logo] : []),
    ...categories.flatMap((category) => (category.image ? [category.image] : [])),
    ...menuItems.flatMap((item) => [item.mainImage, ...item.images].filter(Boolean) as ContentImage[]),
    ...services.flatMap((service) =>
      [service.mainImage, ...service.images].filter(Boolean) as ContentImage[],
    ),
    ...packages.flatMap((pkg) => (pkg.image ? [pkg.image] : [])),
    ...gallery.map((entry) => entry.image),
  ];
}

async function uploadImages() {
  const unique = new Map<string, ContentImage>();
  for (const image of allImages()) {
    if (!unique.has(image.src)) unique.set(image.src, image);
  }

  for (const [src] of unique) {
    if (!src.startsWith("/images/")) continue;
    const filePath = path.join(process.cwd(), "public", src.replace(/^\//, ""));
    if (!existsSync(filePath)) {
      console.warn(`[sanity-seed] Missing image, skipping: ${src}`);
      continue;
    }

    const filename = path.basename(src);
    try {
      const asset = await client.assets.upload("image", readFileSync(filePath), { filename });
      assetCache.set(src, asset._id);
    } catch (error) {
      console.warn(`[sanity-seed] Could not upload ${filename}`, error);
    }
  }

  console.log(`[sanity-seed] Uploaded ${assetCache.size} images.`);
}

function imageField(image: ContentImage | undefined) {
  if (!image) return undefined;
  const assetId = assetCache.get(image.src);
  if (!assetId) return undefined;
  return {
    _type: "imageWithAlt",
    asset: { _type: "reference", _ref: assetId },
    alt: image.alt,
  };
}

function imageArray(images: ContentImage[]) {
  return images
    .map((image) => imageField(image))
    .filter((value): value is NonNullable<typeof value> => Boolean(value));
}

function ref(type: string, id: string) {
  return { _type: "reference", _ref: `${type}-${id}` };
}

function slug(value: string) {
  return { _type: "slug", current: value };
}

async function seed() {
  await uploadImages();

  const { settings, categories, menuItems, services, packages, gallery } = DEMO_CONTENT;
  const transaction = client.transaction();

  transaction.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    ...settings,
    ...(settings.logo ? { logo: imageField(settings.logo) } : {}),
    socialLinks: settings.socialLinks.map((link) => ({
      _key: link.label.toLowerCase().replace(/[^a-z0-9]/g, ""),
      _type: "socialLink",
      ...link,
    })),
  });

  for (const category of categories) {
    transaction.createOrReplace({
      _id: `menuCategory-${category.id}`,
      _type: "menuCategory",
      name: category.name,
      slug: slug(category.slug),
      description: category.description,
      image: imageField(category.image),
      displayOrder: category.displayOrder,
      published: true,
    });
  }

  for (const item of menuItems) {
    transaction.createOrReplace({
      _id: `menuItem-${item.id}`,
      _type: "menuItem",
      name: item.name,
      slug: slug(item.slug),
      mainImage: imageField(item.mainImage),
      images: imageArray(item.images),
      shortDescription: item.shortDescription,
      description: item.description,
      category: item.category ? ref("menuCategory", item.category.id) : undefined,
      price: item.price,
      pricingType: item.pricingType,
      currency: item.currency,
      availability: item.availability,
      availabilityNote: item.availabilityNote,
      dietary: item.dietary,
      allergens: item.allergens,
      featured: item.featured,
      displayOrder: item.displayOrder,
      published: true,
    });
  }

  for (const service of services) {
    transaction.createOrReplace({
      _id: `cateringService-${service.id}`,
      _type: "cateringService",
      name: service.name,
      slug: slug(service.slug),
      description: service.description,
      mainImage: imageField(service.mainImage),
      images: imageArray(service.images),
      inclusions: service.inclusions,
      displayOrder: service.displayOrder,
      published: true,
    });
  }

  for (const pkg of packages) {
    transaction.createOrReplace({
      _id: `cateringPackage-${pkg.id}`,
      _type: "cateringPackage",
      name: pkg.name,
      slug: slug(pkg.slug),
      description: pkg.description,
      image: imageField(pkg.image),
      menuItems: pkg.menuItems.map((item) => ref("menuItem", item.id)),
      services: pkg.services.map((service) => ref("cateringService", service.id)),
      minGuests: pkg.minGuests,
      maxGuests: pkg.maxGuests,
      pricingModel: pkg.pricingModel,
      price: pkg.price,
      currency: pkg.currency,
      extras: pkg.extras.map((extra, index) => ({
        _key: `extra-${index + 1}`,
        _type: "packageExtra",
        ...extra,
      })),
      featured: pkg.featured,
      displayOrder: pkg.displayOrder,
      published: true,
    });
  }

  for (const entry of gallery) {
    transaction.createOrReplace({
      _id: `galleryImage-${entry.id}`,
      _type: "galleryImage",
      image: imageField(entry.image),
      caption: entry.caption,
      alt: entry.alt,
      category: entry.category,
      displayOrder: entry.displayOrder,
      published: true,
    });
  }

  await transaction.commit();

  console.log(
    `[sanity-seed] Seeded ${categories.length} categories, ${menuItems.length} dishes, ` +
      `${services.length} services, ${packages.length} packages, ${gallery.length} gallery images.`,
  );
  console.log("[sanity-seed] Review every field in Sanity Studio before launch.");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
