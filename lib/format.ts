import type { Availability, PricingModel, PricingType } from "@/lib/content/types";

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

export function formatNaira(amount: number | null | undefined) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "Price on request";
  return naira.format(amount);
}

export function formatNumber(value: number) {
  return number.format(value);
}

export function formatMenuPrice(price: number | null, pricingType: PricingType) {
  if (pricingType === "on_request" || price === null) return "Price on request";
  if (pricingType === "per_tray") return `${formatNaira(price)} / tray`;
  if (pricingType === "per_serving") return `${formatNaira(price)} / serving`;
  return formatNaira(price);
}

export function formatPackagePrice(price: number | null, pricingModel: PricingModel) {
  if (pricingModel === "custom" || price === null) return "Bespoke quotation";
  if (pricingModel === "per_person") return `${formatNaira(price)} / guest`;
  if (pricingModel === "starting_at") return `From ${formatNaira(price)}`;
  return formatNaira(price);
}

export const availabilityLabels: Record<Availability, string> = {
  available: "Available",
  limited: "Limited availability",
  unavailable: "Currently unavailable",
  seasonal: "Seasonal",
};

export function formatEventDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export function guestRange(min: number, max?: number | null) {
  if (max) return `${formatNumber(min)}–${formatNumber(max)} guests`;
  return `${formatNumber(min)}+ guests`;
}
