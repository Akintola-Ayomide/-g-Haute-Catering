export type Availability = "available" | "limited" | "unavailable" | "seasonal";
export type PricingType = "fixed" | "per_tray" | "per_serving" | "on_request";
export type PricingModel = "fixed" | "per_person" | "starting_at" | "custom";
export type Currency = "NGN";

export type ContentImage = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  blurDataURL?: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ContentImage;
  displayOrder: number;
};

export type MenuItem = {
  id: string;
  name: string;
  slug: string;
  mainImage?: ContentImage;
  images: ContentImage[];
  shortDescription: string;
  description?: string;
  category: Pick<MenuCategory, "id" | "name" | "slug"> | null;
  price: number | null;
  pricingType: PricingType;
  currency: Currency;
  availability: Availability;
  availabilityNote?: string;
  dietary: string[];
  allergens: string[];
  featured: boolean;
  displayOrder: number;
};

export type CateringService = {
  id: string;
  name: string;
  slug: string;
  description: string;
  mainImage?: ContentImage;
  images: ContentImage[];
  inclusions: string[];
  displayOrder: number;
};

export type PackageExtra = {
  name: string;
  description?: string;
  price: number | null;
};

export type CateringPackage = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: ContentImage;
  menuItems: Pick<MenuItem, "id" | "name" | "slug" | "availability">[];
  services: Pick<CateringService, "id" | "name" | "slug">[];
  minGuests: number;
  maxGuests: number | null;
  pricingModel: PricingModel;
  price: number | null;
  currency: Currency;
  extras: PackageExtra[];
  featured: boolean;
  displayOrder: number;
};

export type GalleryImage = {
  id: string;
  image: ContentImage;
  caption?: string;
  category: string;
  alt: string;
  displayOrder: number;
};

export type SocialLink = {
  label: string;
  url: string;
};

export type SiteSettings = {
  businessName: string;
  shortName: string;
  logo?: ContentImage;
  description: string;
  whatsappNumber: string;
  contactEmail: string;
  phoneNumber: string;
  address: string;
  instagramUrl?: string;
  socialLinks: SocialLink[];
  openingHours: string;
  announcement?: string;
  defaultEnquiryInstructions: string;
};

export type ContentBundle = {
  settings: SiteSettings;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  services: CateringService[];
  packages: CateringPackage[];
  gallery: GalleryImage[];
};
