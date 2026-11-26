import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { CateringPackage } from "@/lib/content/types";
import { formatPackagePrice, guestRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PackageCard({
  pkg,
  featured = false,
  className,
}: {
  pkg: CateringPackage;
  featured?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "flex h-full flex-col border bg-ivory-soft",
        featured ? "border-bronze/60" : "border-line",
        className,
      )}
    >
      <div className="relative">
        <Media
          image={pkg.image}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[16/10] w-full"
        />
        {pkg.featured ? (
          <Badge variant="bronze" className="absolute left-4 top-4 bg-ivory/95">
            Most requested
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-bronze">
          {guestRange(pkg.minGuests, pkg.maxGuests)}
        </p>
        <h3 className="mt-2 font-display text-[1.7rem] leading-tight text-forest">{pkg.name}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{pkg.description}</p>

        <ul className="mt-5 space-y-2 border-t border-line/70 pt-4">
          {pkg.menuItems.slice(0, 3).map((item) => (
            <li key={item.id} className="flex items-start gap-2 text-xs leading-5 text-ink/75">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden="true" />
              {item.name}
            </li>
          ))}
          {pkg.menuItems.length > 3 ? (
            <li className="pl-5 text-[10px] uppercase tracking-[0.1em] text-muted">
              + {pkg.menuItems.length - 3} more dishes
            </li>
          ) : null}
        </ul>

        <div className="mt-auto pt-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Guide price</p>
              <p className="mt-1 font-display text-2xl text-forest">
                {formatPackagePrice(pkg.price, pkg.pricingModel)}
              </p>
            </div>
            <Link
              href={`/packages/${pkg.slug}`}
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
            >
              Details
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <Link
            href={`/contact?package=${pkg.slug}`}
            className={cn(buttonVariants({ size: "md" }), "mt-4 w-full")}
          >
            Request this package
          </Link>
        </div>
      </div>
    </article>
  );
}
