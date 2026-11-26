import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { ServiceCard } from "@/components/site/service-card";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getServices, getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catering Services",
  description:
    "Wedding catering, corporate events, private dining, milestone celebrations, live chef stations and bulk party trays across Lagos.",
  alternates: { canonical: "/catering-services" },
  openGraph: {
    title: "Catering Services — Ògó",
    description:
      "Full-service Nigerian and continental catering for weddings, corporate events, private dining and celebrations in Lagos.",
    url: "/catering-services",
  },
};

const servicePrinciples = [
  "A named service captain for every full-service event.",
  "Menus planned around your programme, venue and guest profile.",
  "Equipment, linen and service ware coordinated in advance.",
  "Dietary requirements briefed to the kitchen and service team.",
];

export default async function CateringServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSiteSettings()]);

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">Full-service catering · Lagos</p>
            <h1 className="display-1 mt-5 max-w-[13ch]">
              Curated hospitality for life&apos;s rare milestones.
            </h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              From a traditional engagement to a board lunch, we bring the same care to the menu,
              the service and the room. Choose a service below or tell us what you are planning.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={cn(buttonVariants({ size: "lg" }))}>
                Request a quote
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/packages"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                View packages
              </Link>
            </div>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <Media
              image={{
                src: "/images/carving-station.jpg",
                alt: "Executive chef carving at a live catering station",
              }}
              sizes="(min-width: 768px) 32vw, 92vw"
              priority
              className="aspect-[4/5] w-full"
            />
          </div>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <SectionHeading
          eyebrow="What we cater"
          title="Six ways to host with Ògó."
          description="Each service can be tailored. If your occasion does not fit neatly into one category, start an enquiry and we will shape it with you."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="bg-forest text-ivory">
        <div className="container-editorial grid gap-12 py-20 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <p className="eyebrow text-bronze-light">The service standard</p>
            <h2 className="display-2 mt-4 text-ivory">
              The food is the centre. The service makes it feel effortless.
            </h2>
            <p className="mt-5 text-sm leading-7 text-ivory/60">
              We plan the practical details early: arrival, power, holding temperatures, service
              flow, staffing and clear-down. On the day, your host should not have to manage the
              kitchen.
            </p>
            <p className="mt-5 text-xs leading-6 text-ivory/45">
              Full-service catering is available across Lagos. Delivery-only and bulk tray orders
              are quoted separately.
            </p>
          </div>
          <ul className="space-y-4 md:col-span-6 md:col-start-7">
            {servicePrinciples.map((principle) => (
              <li
                key={principle}
                className="flex gap-4 border-b border-ivory/15 pb-4 text-sm leading-7 text-ivory/75"
              >
                <Check className="mt-1 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                {principle}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-plain justify-center">Start a conversation</p>
          <h2 className="display-2 mt-5">Tell us what you are planning.</h2>
          <p className="body-lg mx-auto mt-5 max-w-2xl text-muted">
            Share your date, venue, guest count and the style of service you have in mind. We will
            respond with a tailored approach and quotation.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className={cn(buttonVariants({ size: "lg" }))}>
              Request a quote
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={`tel:${settings.phoneNumber.replace(/\s/g, "")}`}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Call {settings.phoneNumber}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
