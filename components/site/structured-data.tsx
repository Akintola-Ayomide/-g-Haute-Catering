import type { SiteSettings } from "@/lib/content/types";
import { absoluteUrl } from "@/lib/utils";

export function StructuredData({ settings }: { settings: SiteSettings }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    name: settings.businessName,
    description: settings.description,
    url: absoluteUrl("/"),
    telephone: settings.phoneNumber,
    email: settings.contactEmail,
    servesCuisine: ["Nigerian", "West African", "Continental"],
    priceRange: "₦₦₦",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Lagos",
      addressCountry: "NG",
    },
    areaServed: {
      "@type": "City",
      name: "Lagos",
    },
    openingHours: settings.openingHours,
    sameAs: [
      ...(settings.instagramUrl ? [settings.instagramUrl] : []),
      ...settings.socialLinks.map((link) => link.url),
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
