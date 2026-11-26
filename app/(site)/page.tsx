import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { MenuCard } from "@/components/site/menu-card";
import { PackageCard } from "@/components/site/package-card";
import { ServiceCard } from "@/components/site/service-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  getFeaturedMenuItems,
  getFeaturedPackages,
  getGalleryImages,
  getMenuItems,
  getServices,
  getSiteSettings,
} from "@/lib/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Premium Nigerian & Continental Catering in Lagos",
  description:
    "Ògó Haute Catering designs and serves Nigerian and continental menus for weddings, corporate events, private dining and celebrations across Lagos.",
  alternates: { canonical: "/" },
};

const processSteps = [
  {
    title: "Tell us about the occasion",
    description:
      "Share your date, guest count, location and the experience you have in mind. We will confirm whether we are available for your date.",
  },
  {
    title: "Build the menu",
    description:
      "We propose dishes around your guests, your budget and the rhythm of the event — from small chops to a seated dinner.",
  },
  {
    title: "Taste and confirm",
    description:
      "For larger events we arrange a tasting. Once the menu, service style and quote are agreed, we confirm the booking in writing.",
  },
  {
    title: "We cater",
    description:
      "Our kitchen, service team and equipment arrive with a run sheet. We handle the food, service and clear-down so you can host.",
  },
];

export default async function HomePage() {
  const [settings, menuItems, featuredItems, featuredPackages, services, gallery] =
    await Promise.all([
      getSiteSettings(),
      getMenuItems(),
      getFeaturedMenuItems(3),
      getFeaturedPackages(3),
      getServices(),
      getGalleryImages(),
    ]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to enquire about catering for an upcoming event.",
  );

  const dishes = featuredItems.length ? featuredItems : menuItems.slice(0, 3);
  const homeServices = services.slice(0, 4);
  const homeGallery = gallery.slice(0, 4);

  return (
    <>
      <section className="relative overflow-hidden bg-forest text-ivory">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, #d6b98c 0, transparent 28%), radial-gradient(circle at 82% 80%, #ad8752 0, transparent 32%)",
          }}
          aria-hidden="true"
        />
        <div className="container-editorial relative grid items-center gap-12 py-16 md:grid-cols-12 md:py-20 lg:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow text-bronze-light">Lagos · Nigerian & continental catering</p>
            <h1 className="display-1 mt-6 max-w-[13ch] text-ivory">
              A feast that carries the weight of the occasion.
            </h1>
            <p className="body-lg mt-7 max-w-xl text-ivory/70">
              Ògó is a Lagos-based catering studio for weddings, corporate events and private
              dining. We bring Nigerian heritage and continental precision to the table — with
              service built around your programme, not ours.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/contact" className={cn(buttonVariants({ variant: "bronze", size: "lg" }))}>
                Request a quote
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/menu"
                className={cn(buttonVariants({ variant: "outlineLight", size: "lg" }))}
              >
                Explore the menu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ivory/15 pt-6 text-[10px] uppercase tracking-[0.14em] text-ivory/50">
              <span>Weddings</span>
              <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />
              <span>Corporate</span>
              <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />
              <span>Private dining</span>
              <span className="h-1 w-1 rounded-full bg-bronze" aria-hidden="true" />
              <span>Bulk orders</span>
            </div>
          </div>

          <div className="relative md:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 border border-bronze/35" aria-hidden="true" />
              <Media
                image={{
                  src: "/images/wedding-feast.png",
                  alt: "Golden platter of smoky jollof rice and grilled prawns at a Nigerian wedding",
                }}
                sizes="(min-width: 768px) 38vw, 92vw"
                priority
                className="aspect-[4/5] w-full"
              />
              <div className="absolute bottom-4 left-4 right-4 border border-ivory/20 bg-forest-deep/85 p-4 backdrop-blur-sm">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-bronze-light">
                  From the kitchen
                </p>
                <p className="mt-1.5 font-display text-lg leading-snug text-ivory">
                  Menus built around your date, your guests and the dishes they will remember.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-6">
            <Media
              image={{
                src: "/images/banquet-table.jpg",
                alt: "Bespoke Nigerian banquet table with copper cloches and floral styling",
              }}
              sizes="(min-width: 768px) 45vw, 92vw"
              className="aspect-[5/4] w-full"
            />
            <div className="absolute -bottom-8 -right-4 hidden w-44 border border-ivory bg-ivory p-3 shadow-soft sm:block">
              <Media
                image={{
                  src: "/images/chef-plating.jpg",
                  alt: "Chef plating a fine dining West African course",
                }}
                sizes="176px"
                className="aspect-square w-full"
              />
            </div>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <p className="eyebrow">The house</p>
            <h2 className="display-2 mt-4">
              Nigerian heritage, held to a continental standard.
            </h2>
            <div className="body-lg mt-6 space-y-4 text-muted">
              <p>
                We cook the food we grew up with — firewood jollof, proper egusi, suya with a
                serious yaji crust — and serve it with the discipline of a modern catering house.
              </p>
              <p>
                Every enquiry starts with a conversation about the occasion: the room, the guest
                list, the service style and the parts of the menu that matter most to your family.
              </p>
            </div>
            <Link href="/about" className="link-underline mt-7 inline-flex text-sm font-semibold">
              Meet the house
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-ivory-soft">
        <div className="container-editorial py-20 md:py-24">
          <SectionHeading
            eyebrow="Signature dishes"
            title="The dishes guests ask about afterwards."
            description="A small selection from our current menu. Prices are guides and availability is confirmed for your event date."
            action={
              <Link href="/menu" className={cn(buttonVariants({ variant: "outline", size: "md" }))}>
                View full menu
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {dishes.length ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {dishes.map((item, index) => (
                <MenuCard key={item.id} item={item} priority={index === 0} />
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-line bg-ivory p-8 text-sm text-muted">
              Our featured dishes are being updated. Browse the{" "}
              <Link href="/menu" className="link-underline">
                full menu
              </Link>{" "}
              or send us an enquiry.
            </div>
          )}
        </div>
      </section>

      <section className="container-editorial py-20 md:py-28">
        <SectionHeading
          eyebrow="How we serve"
          title="Catering for the occasions that matter."
          description="From a traditional engagement to a board lunch, the standard of the food and the service stays the same."
          action={
            <Link
              href="/catering-services"
              className={cn(buttonVariants({ variant: "outline", size: "md" }))}
            >
              All services
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {homeServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="bg-ivory-deep/60">
        <div className="container-editorial py-20 md:py-24">
          <SectionHeading
            eyebrow="Catering packages"
            title="A starting point, not a straitjacket."
            description="Our packages bring the menu, service and equipment together. Every package can be adjusted after consultation."
            action={
              <Link href="/packages" className={cn(buttonVariants({ variant: "outline", size: "md" }))}>
                Compare packages
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} featured={pkg.featured} />
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-xs leading-6 text-muted">
            Package prices are guide prices in Nigerian naira. Final quotations depend on the
            event requirements, service style, location and confirmation by the Ògó team. A
            package enquiry is not a confirmed booking.
          </p>
        </div>
      </section>

      <section className="bg-forest text-ivory">
        <div className="container-editorial py-20 md:py-24">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-bronze-light">The process</p>
              <h2 className="display-2 mt-4 text-ivory">From first message to final course.</h2>
              <p className="mt-6 text-sm leading-7 text-ivory/60">
                A clear process keeps the food, the service and the room moving together. We will
                tell you honestly what is possible for your date and budget.
              </p>
              <div className="mt-8 flex items-center gap-3 text-xs text-ivory/60">
                <Check className="h-4 w-4 text-bronze" aria-hidden="true" />
                Final availability is confirmed by the kitchen.
              </div>
            </div>

            <ol className="grid gap-px bg-ivory/15 sm:grid-cols-2 lg:col-span-8">
              {processSteps.map((step, index) => (
                <li key={step.title} className="bg-forest p-7">
                  <span className="font-display text-3xl text-bronze/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-display text-2xl text-ivory">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-ivory/60">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="container-editorial py-20 md:py-24">
        <SectionHeading
          eyebrow="The visual archive"
          title="A sense of the room."
          description="Food, tables and service from our kitchen. Every event is different; these are a few of the moments we have styled."
          action={
            <Link href="/gallery" className={cn(buttonVariants({ variant: "outline", size: "md" }))}>
              Open gallery
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {homeGallery.map((image, index) => (
            <Link
              key={image.id}
              href="/gallery"
              className="group relative block overflow-hidden"
              aria-label={image.caption ?? image.alt}
            >
              <Media
                image={image.image}
                sizes="(min-width: 768px) 25vw, 50vw"
                className={cn(
                  "w-full",
                  index % 2 === 0 ? "aspect-[4/5]" : "aspect-square",
                )}
                imageClassName="transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/55 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <span className="absolute bottom-3 left-3 right-3 translate-y-2 text-[9px] uppercase tracking-[0.14em] text-ivory opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                {image.category}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-ivory-deep/60">
        <div className="container-editorial py-20 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="bronze">Now taking enquiries</Badge>
            <h2 className="display-2 mt-5">Tell us about your occasion.</h2>
            <p className="body-lg mx-auto mt-5 max-w-2xl text-muted">
              Share your date, guest count and the experience you have in mind. We will review the
              request and respond with a tailored quotation.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className={cn(buttonVariants({ size: "lg" }))}>
                Request a quote
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }))}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp us
              </a>
            </div>
            <p className="mt-5 text-xs leading-6 text-muted">
              Submitting an enquiry does not confirm a booking. The Ògó team will confirm
              availability and pricing before anything is agreed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
