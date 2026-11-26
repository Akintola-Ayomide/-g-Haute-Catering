import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { DEMO_CONTENT } from "@/lib/content/demo";
import type {
  CateringPackage,
  CateringService,
  GalleryImage,
  MenuCategory,
  MenuItem,
  SiteSettings,
} from "@/lib/content/types";
import { isSanityConfigured, sanityFetch } from "@/lib/sanity/client";
import { toContentImage, toContentImages } from "@/lib/sanity/image";
import {
  galleryQuery,
  menuCategoriesQuery,
  menuItemsQuery,
  packagesQuery,
  servicesQuery,
  siteSettingsQuery,
} from "@/lib/sanity/queries";
import type {
  RawCategory,
  RawGalleryImage,
  RawMenuItem,
  RawPackage,
  RawService,
  RawSettings,
} from "@/lib/sanity/types";

function mapCategory(raw: RawCategory): MenuCategory {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description ?? undefined,
    image: toContentImage(raw.image, raw.name),
    displayOrder: raw.displayOrder ?? 0,
  };
}

function mapMenuItem(raw: RawMenuItem): MenuItem {
  const category =
    raw.category?.id && raw.category.name && raw.category.slug && raw.category.published !== false
      ? {
          id: raw.category.id,
          name: raw.category.name,
          slug: raw.category.slug,
        }
      : null;

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    mainImage: toContentImage(raw.mainImage, raw.name),
    images: toContentImages(raw.images, raw.name),
    shortDescription: raw.shortDescription ?? "",
    description: raw.description ?? undefined,
    category,
    price: typeof raw.price === "number" ? raw.price : null,
    pricingType: raw.pricingType ?? "on_request",
    currency: "NGN",
    availability: raw.availability ?? "available",
    availabilityNote: raw.availabilityNote ?? undefined,
    dietary: raw.dietary ?? [],
    allergens: raw.allergens ?? [],
    featured: Boolean(raw.featured),
    displayOrder: raw.displayOrder ?? 0,
  };
}

function mapService(raw: RawService): CateringService {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description ?? "",
    mainImage: toContentImage(raw.mainImage, raw.name),
    images: toContentImages(raw.images, raw.name),
    inclusions: raw.inclusions ?? [],
    displayOrder: raw.displayOrder ?? 0,
  };
}

function mapPackage(raw: RawPackage): CateringPackage {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description ?? "",
    image: toContentImage(raw.image, raw.name),
    menuItems: (raw.menuItems ?? [])
      .filter(
        (item): item is NonNullable<typeof item> & { id: string; name: string; slug: string } =>
          Boolean(item?.id && item.name && item.slug && item.published !== false),
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        availability: item.availability ?? "available",
      })),
    services: (raw.services ?? [])
      .filter(
        (service): service is NonNullable<typeof service> & {
          id: string;
          name: string;
          slug: string;
        } => Boolean(service?.id && service.name && service.slug && service.published !== false),
      )
      .map((service) => ({ id: service.id, name: service.name, slug: service.slug })),
    minGuests: raw.minGuests ?? 1,
    maxGuests: typeof raw.maxGuests === "number" ? raw.maxGuests : null,
    pricingModel: raw.pricingModel ?? "custom",
    price: typeof raw.price === "number" ? raw.price : null,
    currency: "NGN",
    extras: (raw.extras ?? [])
      .filter((extra): extra is { name: string; description?: string | null; price?: number | null } =>
        Boolean(extra?.name),
      )
      .map((extra) => ({
        name: extra.name,
        description: extra.description ?? undefined,
        price: typeof extra.price === "number" ? extra.price : null,
      })),
    featured: Boolean(raw.featured),
    displayOrder: raw.displayOrder ?? 0,
  };
}

function mapGallery(raw: RawGalleryImage): GalleryImage | null {
  const alt = raw.alt ?? raw.caption ?? "Ògó catering";
  const image = toContentImage(raw.image, alt);
  if (!image) return null;

  return {
    id: raw.id,
    image: { ...image, alt },
    caption: raw.caption ?? undefined,
    category: raw.category ?? "Catering",
    alt,
    displayOrder: raw.displayOrder ?? 0,
  };
}

function mapSettings(raw: RawSettings): SiteSettings {
  return {
    businessName: raw.businessName ?? DEMO_CONTENT.settings.businessName,
    shortName: raw.shortName ?? DEMO_CONTENT.settings.shortName,
    logo: toContentImage(raw.logo, raw.businessName ?? DEMO_CONTENT.settings.businessName),
    description: raw.description ?? DEMO_CONTENT.settings.description,
    whatsappNumber: raw.whatsappNumber ?? DEMO_CONTENT.settings.whatsappNumber,
    contactEmail: raw.contactEmail ?? DEMO_CONTENT.settings.contactEmail,
    phoneNumber: raw.phoneNumber ?? DEMO_CONTENT.settings.phoneNumber,
    address: raw.address ?? DEMO_CONTENT.settings.address,
    instagramUrl: raw.instagramUrl ?? undefined,
    socialLinks: (raw.socialLinks ?? [])
      .filter((link): link is { label: string; url: string } => Boolean(link?.label && link.url))
      .map((link) => ({ label: link.label, url: link.url })),
    openingHours: raw.openingHours ?? DEMO_CONTENT.settings.openingHours,
    announcement: raw.announcement ?? undefined,
    defaultEnquiryInstructions:
      raw.defaultEnquiryInstructions ?? DEMO_CONTENT.settings.defaultEnquiryInstructions,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "site-settings");

  if (!isSanityConfigured) return DEMO_CONTENT.settings;

  const raw = await sanityFetch<RawSettings>(siteSettingsQuery);
  return raw ? mapSettings(raw) : DEMO_CONTENT.settings;
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "menu");

  if (!isSanityConfigured) return DEMO_CONTENT.categories;

  const raw = await sanityFetch<RawCategory[]>(menuCategoriesQuery);
  return (raw ?? []).map(mapCategory);
}

export async function getMenuItems(): Promise<MenuItem[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "menu");

  if (!isSanityConfigured) return DEMO_CONTENT.menuItems;

  const raw = await sanityFetch<RawMenuItem[]>(menuItemsQuery);
  return (raw ?? []).map(mapMenuItem).filter((item) => item.category !== null);
}

export async function getFeaturedMenuItems(limit = 3): Promise<MenuItem[]> {
  const items = await getMenuItems();
  return items.filter((item) => item.featured).slice(0, limit);
}

export async function getMenuItemBySlug(slug: string): Promise<MenuItem | null> {
  const items = await getMenuItems();
  return items.find((item) => item.slug === slug) ?? null;
}

export async function getServices(): Promise<CateringService[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "services");

  if (!isSanityConfigured) return DEMO_CONTENT.services;

  const raw = await sanityFetch<RawService[]>(servicesQuery);
  return (raw ?? []).map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<CateringService | null> {
  const services = await getServices();
  return services.find((service) => service.slug === slug) ?? null;
}

export async function getPackages(): Promise<CateringPackage[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "packages");

  if (!isSanityConfigured) return DEMO_CONTENT.packages;

  const raw = await sanityFetch<RawPackage[]>(packagesQuery);
  return (raw ?? []).map(mapPackage);
}

export async function getFeaturedPackages(limit = 3): Promise<CateringPackage[]> {
  const packages = await getPackages();
  return packages.filter((entry) => entry.featured).slice(0, limit);
}

export async function getPackageBySlug(slug: string): Promise<CateringPackage | null> {
  const packages = await getPackages();
  return packages.find((entry) => entry.slug === slug) ?? null;
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", "gallery");

  if (!isSanityConfigured) return DEMO_CONTENT.gallery;

  const raw = await sanityFetch<RawGalleryImage[]>(galleryQuery);
  return (raw ?? [])
    .map(mapGallery)
    .filter((image): image is GalleryImage => image !== null);
}
