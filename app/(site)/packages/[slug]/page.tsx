import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Media } from "@/components/site/media";
import { PackageCard } from "@/components/site/package-card";
import { AvailabilityBadge, Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getPackageBySlug, getPackages, getSiteSettings } from "@/lib/content";
import { EMPTY_DATASET_SLUG, staticParamsFromSlugs } from "@/lib/content/static-params";
import { formatNaira, formatPackagePrice, guestRange } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { absoluteUrl, cn } from "@/lib/utils";

export const instant = false;

export async function generateStaticParams() {
  const packages = await getPackages();
  return staticParamsFromSlugs(packages.map((pkg) => pkg.slug));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);

  if (!pkg) return { title: "Package not found" };

  return {
    title: pkg.name,
    description: pkg.description.slice(0, 160),
    alternates: { canonical: `/packages/${pkg.slug}` },
    openGraph: {
      title: `${pkg.name} — Ògó`,
      description: pkg.description.slice(0, 160),
      url: `/packages/${pkg.slug}`,
      images: pkg.image
        ? [
            {
              url: pkg.image.src.startsWith("http") ? pkg.image.src : absoluteUrl(pkg.image.src),
              alt: pkg.image.alt,
            },
          ]
        : undefined,
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_DATASET_SLUG) notFound();

  const [pkg, settings, allPackages] = await Promise.all([
    getPackageBySlug(slug),
    getSiteSettings(),
    getPackages(),
  ]);

  if (!pkg) notFound();

  const related = allPackages.filter((entry) => entry.id !== pkg.id).slice(0, 3);
  const includesFromServices = Array.from(
    new Set(pkg.services.flatMap((service) => service.name)),
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Ògó, I would like to discuss the ${pkg.name} package for an upcoming event.`,
  );

  return (
    <>
      <div className="container-editorial pt-8">
        <nav aria-label="Breadcrumb" className="text-[10px] uppercase tracking-[0.12em] text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-forest">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/packages" className="hover:text-forest">
                Packages
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-forest">{pkg.name}</li>
          </ol>
        </nav>
      </div>

      <section className="container-editorial grid gap-10 py-10 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          <Media
            image={pkg.image}
            sizes="(min-width: 768px) 58vw, 92vw"
            priority
            className="aspect-[4/3] w-full"
          />
          <div className="mt-5 grid grid-cols-3 gap-4 border-t border-line pt-4">
            <div>
              <p className="text-[9px] uppercase tracking-[0.13em] text-muted">Guest range</p>
              <p className="mt-1 text-sm font-semibold text-forest">
                {guestRange(pkg.minGuests, pkg.maxGuests)}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.13em] text-muted">Service style</p>
              <p className="mt-1 text-sm font-semibold text-forest">
                {pkg.pricingModel === "per_person" ? "Per guest" : "Bespoke"}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.13em] text-muted">Dishes</p>
              <p className="mt-1 text-sm font-semibold text-forest">{pkg.menuItems.length}</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">Package</p>
            {pkg.featured ? (
              <Badge variant="bronze" className="ml-auto">
                Most requested
              </Badge>
            ) : null}
          </div>
          <h1 className="display-2 mt-4">{pkg.name}</h1>
          <p className="body-lg mt-5 text-muted">{pkg.description}</p>

          <div className="mt-7 border-y border-line py-5">
            <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Guide price</p>
            <p className="mt-1 font-display text-4xl text-forest">
              {formatPackagePrice(pkg.price, pkg.pricingModel)}
            </p>
            <p className="mt-2 text-xs leading-6 text-muted">
              {pkg.pricingModel === "per_person"
                ? "Guide price per guest. Minimum guest count applies. Final pricing depends on menu, venue and service requirements."
                : pkg.pricingModel === "starting_at"
                  ? "Starting price. Final quotation depends on menu, guest count, venue and service requirements."
                  : pkg.pricingModel === "fixed"
                    ? "Guide event price. Inclusions and any venue-dependent costs are confirmed in writing."
                    : "Pricing is confirmed after consultation, based on menu, venue and service requirements."}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/contact?package=${pkg.slug}`}
              className={cn(buttonVariants({ size: "lg" }), "flex-1")}
            >
              Request this package
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), "flex-1")}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>

          <p className="mt-4 text-xs leading-6 text-muted">
            Submitting an enquiry does not confirm a booking. We will confirm availability and send a
            written quotation.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-ivory-soft">
        <div className="container-editorial grid gap-12 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <h2 className="display-3">What is on the table.</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              The package includes the following dishes. Substitutions are possible where
              availability allows, and are confirmed at quotation stage.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {pkg.menuItems.map((item) => (
                <li key={item.id} className="border border-line bg-ivory p-4">
                  <Link
                    href={`/menu/${item.slug}`}
                    className="flex items-start justify-between gap-3 text-sm font-medium text-forest hover:text-bronze"
                  >
                    <span className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                      {item.name}
                    </span>
                    <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                  <div className="mt-3 pl-6">
                    <AvailabilityBadge availability={item.availability} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
              Services included
            </h2>
            <ul className="mt-4 space-y-3">
              {pkg.services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/catering-services/${service.slug}`}
                    className="flex items-center justify-between gap-2 border-b border-line pb-3 text-sm text-ink/80 hover:text-forest"
                  >
                    {service.name}
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            {includesFromServices.length ? (
              <p className="mt-4 text-xs leading-6 text-muted">
                Full service details are set out in the written quotation.
              </p>
            ) : null}

            {pkg.extras.length ? (
              <>
                <h2 className="mt-8 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
                  Optional additions
                </h2>
                <ul className="mt-4 space-y-4">
                  {pkg.extras.map((extra) => (
                    <li key={extra.name} className="border-b border-line pb-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm font-medium text-forest">{extra.name}</p>
                        <p className="shrink-0 text-xs text-muted">
                          {extra.price === null ? "On request" : formatNaira(extra.price)}
                        </p>
                      </div>
                      {extra.description ? (
                        <p className="mt-1 text-xs leading-6 text-muted">{extra.description}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            <div className="mt-8 border border-line bg-ivory p-5">
              <div className="flex items-center gap-2 text-forest">
                <Users className="h-4 w-4 text-bronze" aria-hidden="true" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">
                  Guest range
                </p>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">
                This package is designed for {guestRange(pkg.minGuests, pkg.maxGuests)}. If your
                numbers fall outside the range, we can still quote — the menu and service plan will
                be adjusted.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="container-editorial py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Other packages</p>
              <h2 className="display-2 mt-3">You may also consider.</h2>
            </div>
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All packages
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((entry) => (
              <PackageCard key={entry.id} pkg={entry} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
