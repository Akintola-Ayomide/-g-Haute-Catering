import type {
  Availability,
  PricingModel,
  PricingType,
} from "@/lib/content/types";
import type { SanityImageValue } from "@/lib/sanity/image";

export type RawSettings = {
  businessName?: string | null;
  shortName?: string | null;
  logo?: SanityImageValue;
  description?: string | null;
  whatsappNumber?: string | null;
  contactEmail?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  instagramUrl?: string | null;
  socialLinks?: { label?: string | null; url?: string | null }[] | null;
  openingHours?: string | null;
  announcement?: string | null;
  defaultEnquiryInstructions?: string | null;
};

export type RawCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: SanityImageValue;
  displayOrder?: number | null;
};

export type RawMenuItem = {
  id: string;
  name: string;
  slug: string;
  mainImage?: SanityImageValue;
  images?: SanityImageValue[] | null;
  shortDescription?: string | null;
  description?: string | null;
  category?: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    published?: boolean | null;
  } | null;
  price?: number | null;
  pricingType?: PricingType | null;
  currency?: string | null;
  availability?: Availability | null;
  availabilityNote?: string | null;
  dietary?: string[] | null;
  allergens?: string[] | null;
  featured?: boolean | null;
  displayOrder?: number | null;
};

export type RawService = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  mainImage?: SanityImageValue;
  images?: SanityImageValue[] | null;
  inclusions?: string[] | null;
  displayOrder?: number | null;
};

export type RawPackage = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: SanityImageValue;
  menuItems?: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    availability?: Availability | null;
    published?: boolean | null;
  }[] | null;
  services?: {
    id?: string | null;
    name?: string | null;
    slug?: string | null;
    published?: boolean | null;
  }[] | null;
  minGuests?: number | null;
  maxGuests?: number | null;
  pricingModel?: PricingModel | null;
  price?: number | null;
  currency?: string | null;
  extras?: { name?: string | null; description?: string | null; price?: number | null }[] | null;
  featured?: boolean | null;
  displayOrder?: number | null;
};

export type RawGalleryImage = {
  id: string;
  image?: SanityImageValue;
  caption?: string | null;
  category?: string | null;
  alt?: string | null;
  displayOrder?: number | null;
};
