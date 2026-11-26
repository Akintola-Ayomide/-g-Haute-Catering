import type { MetadataRoute } from "next";

import { getMenuItems, getPackages, getServices } from "@/lib/content";
import { absoluteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, services, packages] = await Promise.all([
    getMenuItems(),
    getServices(),
    getPackages(),
  ]);

  const staticPages = ["/", "/about", "/menu", "/catering-services", "/packages", "/gallery", "/contact"].map(
    (path) => ({
      url: absoluteUrl(path),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.8,
    }),
  );

  return [
    ...staticPages,
    ...items.map((item) => ({
      url: absoluteUrl(`/menu/${item.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(`/catering-services/${service.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...packages.map((pkg) => ({
      url: absoluteUrl(`/packages/${pkg.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
