import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Media } from "@/components/site/media";
import { PackageCard } from "@/components/site/package-card";
import { buttonVariants } from "@/components/ui/button";
import { getPackages, getServiceBySlug, getServices, getSiteSettings } from "@/lib/content";
import { EMPTY_DATASET_SLUG, staticParamsFromSlugs } from "@/lib/content/static-params";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const instant = false;

export async function generateStaticParams() {
  const services = await getServices();
  return staticParamsFromSlugs(services.map((service) => service.slug));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) return { title: "Service not found" };

  return {
    title: service.name,
    description: service.description.slice(0, 160),
    alternates: { canonical: `/catering-services/${service.slug}` },
    openGraph: {
      title: `${service.name} — Ògó`,
      description: service.description.slice(0, 160),
      url: `/catering-services/${service.slug}`,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_DATASET_SLUG) notFound();

  const [service, settings, packages] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
    getPackages(),
  ]);

  if (!service) notFound();

  const relatedPackages = packages
    .filter((pkg) => pkg.services.some((entry) => entry.id === service.id))
    .slice(0, 3);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Ògó, I would like to discuss ${service.name.toLowerCase()} for an upcoming event.`,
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
              <Link href="/catering-services" className="hover:text-forest">
                Catering services
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-forest">{service.name}</li>
          </ol>
        </nav>
      </div>

      <section className="container-editorial grid gap-10 py-10 md:grid-cols-12 md:py-16">
        <div className="md:col-span-6">
          <Media
            image={service.mainImage}
            sizes="(min-width: 768px) 50vw, 92vw"
            priority
            className="aspect-[4/5] w-full"
          />
          {service.images.length > 1 ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {service.images.slice(1, 3).map((image) => (
                <Media
                  key={image.src}
                  image={image}
                  sizes="(min-width: 768px) 25vw, 45vw"
                  className="aspect-[4/3] w-full"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="md:col-span-6 md:pl-6">
          <p className="eyebrow">Service</p>
          <h1 className="display-2 mt-4">{service.name}</h1>
          <p className="body-lg mt-5 text-muted">{service.description}</p>

          <div className="mt-8 border-t border-line pt-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
              What is included
            </h2>
            <ul className="mt-4 space-y-3">
              {service.inclusions.map((inclusion) => (
                <li key={inclusion} className="flex gap-3 text-sm leading-6 text-ink/80">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                  {inclusion}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "flex-1")}>
              Request a quote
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

          <p className="mt-5 text-xs leading-6 text-muted">
            Final inclusions, staffing and equipment depend on the venue and event programme. All
            details are confirmed in the written quotation.
          </p>
        </div>
      </section>

      {relatedPackages.length ? (
        <section className="border-t border-line bg-ivory-soft">
          <div className="container-editorial py-16 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Packages</p>
                <h2 className="display-2 mt-3">This service appears in.</h2>
              </div>
              <Link
                href="/catering-services"
                className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All services
              </Link>
            </div>
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {relatedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
