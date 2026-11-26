import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Media } from "@/components/site/media";
import { MenuCard } from "@/components/site/menu-card";
import { AvailabilityBadge, Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getMenuItemBySlug, getMenuItems, getSiteSettings } from "@/lib/content";
import { EMPTY_DATASET_SLUG, staticParamsFromSlugs } from "@/lib/content/static-params";
import { formatMenuPrice } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { absoluteUrl, cn } from "@/lib/utils";

export const instant = false;

export async function generateStaticParams() {
  const items = await getMenuItems();
  return staticParamsFromSlugs(items.map((item) => item.slug));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getMenuItemBySlug(slug);

  if (!item) {
    return { title: "Dish not found" };
  }

  return {
    title: item.name,
    description: item.shortDescription,
    alternates: { canonical: `/menu/${item.slug}` },
    openGraph: {
      title: `${item.name} — Ògó`,
      description: item.shortDescription,
      url: `/menu/${item.slug}`,
      images: item.mainImage
        ? [{ url: item.mainImage.src.startsWith("http") ? item.mainImage.src : absoluteUrl(item.mainImage.src), alt: item.mainImage.alt }]
        : undefined,
    },
  };
}

export default async function MenuItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_DATASET_SLUG) notFound();

  const [item, settings, allItems] = await Promise.all([
    getMenuItemBySlug(slug),
    getSiteSettings(),
    getMenuItems(),
  ]);

  if (!item) notFound();

  const orderable = item.availability !== "unavailable";
  const related = allItems
    .filter((entry) => entry.category?.slug === item.category?.slug && entry.id !== item.id)
    .slice(0, 3);

  const images = [item.mainImage, ...item.images].filter(
    (image, index, list): image is NonNullable<typeof image> =>
      Boolean(image) && list.findIndex((entry) => entry?.src === image?.src) === index,
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Ògó, I would like to ask about "${item.name}" for an upcoming event.`,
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
              <Link href="/menu" className="hover:text-forest">
                Menu
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-forest">{item.name}</li>
          </ol>
        </nav>
      </div>

      <section className="container-editorial grid gap-10 py-10 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          <Media
            image={images[0]}
            sizes="(min-width: 768px) 58vw, 92vw"
            priority
            className="aspect-[4/3] w-full"
          />
          {images.length > 1 ? (
            <div className="mt-3 grid grid-cols-3 gap-3">
              {images.slice(1, 4).map((image) => (
                <Media
                  key={image.src}
                  image={image}
                  sizes="(min-width: 768px) 18vw, 30vw"
                  className="aspect-square w-full"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="md:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            {item.category ? (
              <Link
                href={`/menu?category=${item.category.slug}`}
                className="text-[9px] font-semibold uppercase tracking-[0.16em] text-bronze hover:text-forest"
              >
                {item.category.name}
              </Link>
            ) : null}
            <AvailabilityBadge availability={item.availability} className="ml-auto" />
          </div>

          <h1 className="display-2 mt-4">{item.name}</h1>
          <p className="mt-4 text-sm leading-7 text-muted">{item.shortDescription}</p>

          <div className="mt-6 border-y border-line py-5">
            <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Guide price</p>
            <p className="mt-1 font-display text-3xl text-forest">
              {formatMenuPrice(item.price, item.pricingType)}
            </p>
            {item.availabilityNote ? (
              <p className="mt-2 text-xs leading-6 text-muted">{item.availabilityNote}</p>
            ) : null}
          </div>

          {item.description ? (
            <div className="mt-6 text-sm leading-7 text-muted">
              <p>{item.description}</p>
            </div>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <h2 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
                Dietary
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.dietary.length ? (
                  item.dietary.map((tag) => (
                    <Badge key={tag} variant="neutral">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-muted">No dietary tags listed</span>
                )}
              </div>
            </div>
            <div>
              <h2 className="text-[9px] font-semibold uppercase tracking-[0.16em] text-forest">
                Allergens
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.allergens.length ? (
                  item.allergens.map((tag) => (
                    <Badge key={tag} variant="limited">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-muted">None declared</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {orderable ? (
              <>
                <Link
                  href={`/contact?items=${item.id}`}
                  className={cn(buttonVariants({ size: "lg" }), "w-full")}
                >
                  Include in an enquiry
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), "w-full")}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ask about this dish
                </a>
              </>
            ) : (
              <div className="border border-danger/20 bg-danger/5 p-4 text-sm leading-6 text-danger">
                This dish is currently unavailable and cannot be added to an enquiry. Please contact
                us and we will suggest an alternative.
              </div>
            )}
          </div>

          <p className="mt-5 text-xs leading-6 text-muted">
            Menu prices are guides and may change with market availability. A dish marked available
            is not guaranteed for every event date; the kitchen confirms final availability for your
            date.
          </p>
        </div>
      </section>

      {related.length ? (
        <section className="border-t border-line bg-ivory-soft">
          <div className="container-editorial py-16 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">More from the kitchen</p>
                <h2 className="display-2 mt-3">In the same chapter.</h2>
              </div>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to the menu
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((entry) => (
                <MenuCard key={entry.id} item={entry} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
