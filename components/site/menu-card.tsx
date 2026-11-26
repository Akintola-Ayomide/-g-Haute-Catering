import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { AvailabilityBadge } from "@/components/ui/badge";
import type { MenuItem } from "@/lib/content/types";
import { formatMenuPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function MenuCard({
  item,
  priority = false,
  className,
}: {
  item: MenuItem;
  priority?: boolean;
  className?: string;
}) {
  const orderable = item.availability !== "unavailable";

  return (
    <article className={cn("group flex h-full flex-col", className)}>
      <Link
        href={`/menu/${item.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
        aria-label={`View ${item.name}`}
      >
        <Media
          image={item.mainImage}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="aspect-[4/3] w-full"
          imageClassName="transition-transform duration-700 group-hover:scale-[1.035]"
        />
      </Link>

      <div className="flex flex-1 flex-col border-x border-b border-line/80 bg-ivory-soft px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {item.category ? (
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-bronze">
              {item.category.name}
            </p>
          ) : null}
          <AvailabilityBadge availability={item.availability} className="ml-auto" />
        </div>

        <h3 className="mt-3 font-display text-[1.55rem] leading-[1.15] text-forest">
          <Link href={`/menu/${item.slug}`} className="transition-colors hover:text-bronze">
            {item.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{item.shortDescription}</p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Guide price</p>
            <p className="mt-1 text-sm font-semibold text-forest">
              {formatMenuPrice(item.price, item.pricingType)}
            </p>
          </div>
          {orderable ? (
            <Link
              href={`/contact?items=${item.id}`}
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest underline decoration-bronze/60 underline-offset-4 transition-colors hover:text-bronze"
            >
              Enquire
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          ) : (
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              Not orderable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
