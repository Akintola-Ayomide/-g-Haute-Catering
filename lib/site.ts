export const SITE_NAME = "Ògó Haute Catering";
export const SITE_SHORT_NAME = "Ògó";

export const mainNavigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/menu", label: "Our Menu" },
  { href: "/catering-services", label: "Catering Services" },
  { href: "/packages", label: "Packages" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNavigation = [
  { href: "/menu", label: "Our Menu" },
  { href: "/catering-services", label: "Catering Services" },
  { href: "/packages", label: "Packages" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About the House" },
  { href: "/contact", label: "Request a Quote" },
] as const;

export const eventTypes = [
  "Wedding or traditional ceremony",
  "Corporate event",
  "Birthday or private celebration",
  "Private dining",
  "Bulk order or party trays",
  "Other occasion",
] as const;

export const budgetRanges = [
  "Under ₦500,000",
  "₦500,000 – ₦1,000,000",
  "₦1,000,000 – ₦2,500,000",
  "₦2,500,000 – ₦5,000,000",
  "₦5,000,000 – ₦10,000,000",
  "Above ₦10,000,000",
  "Prefer to discuss",
] as const;

export const quoteStatuses = [
  "NEW",
  "REVIEWING",
  "QUOTATION_SENT",
  "ACCEPTED",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
] as const;

export const quoteStatusLabels: Record<(typeof quoteStatuses)[number], string> = {
  NEW: "New",
  REVIEWING: "Reviewing",
  QUOTATION_SENT: "Quotation sent",
  ACCEPTED: "Accepted",
  COMPLETED: "Completed",
  DECLINED: "Declined",
  CANCELLED: "Cancelled",
};
