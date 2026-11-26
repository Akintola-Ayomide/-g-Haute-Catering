import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import type { CateringService } from "@/lib/content/types";

export function ServiceCard({ service }: { service: CateringService }) {
  return (
    <article className="group flex h-full flex-col border border-line bg-ivory-soft">
      <Media
        image={service.mainImage}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] w-full"
        imageClassName="transition-transform duration-700 group-hover:scale-[1.035]"
      />
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.55rem] leading-tight text-forest">
          <Link href={`/catering-services/${service.slug}`} className="hover:text-bronze">
            {service.name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{service.description}</p>
        <div className="mt-auto pt-5">
          <Link
            href={`/catering-services/${service.slug}`}
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
          >
            Explore service
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
