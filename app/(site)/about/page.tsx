import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About the House",
  description:
    "Ògó Haute Catering is a Lagos catering studio bringing Nigerian heritage and continental precision to weddings, corporate events and private dining.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Ògó Haute Catering",
    description:
      "A Lagos catering studio built around Nigerian heritage, continental technique and service that respects the occasion.",
    url: "/about",
  },
};

const pillars = [
  {
    title: "Provenance",
    label: "Where it comes from",
    description:
      "Peppers, grains, palm oil, fish and meat are chosen for flavour first. We build relationships with suppliers who can meet a consistent standard, then cook with the seasons rather than against them.",
  },
  {
    title: "Technique",
    label: "How it is made",
    description:
      "Nigerian cooking is precise. The right heat, the right rest, the right hand with a swallow. We pair that knowledge with continental pastry, butchery and plating discipline.",
  },
  {
    title: "Service",
    label: "How it arrives",
    description:
      "Food is only part of the occasion. We plan service timing, staffing, equipment and clear-down so the room moves as it should and the host can stay present.",
  },
];

const standards = [
  "Menus are planned around the event date and guest profile, not pulled from a fixed catalogue.",
  "Allergens and dietary requirements are documented before service and briefed to the team.",
  "Final availability and pricing are confirmed by the kitchen before a booking is agreed.",
  "Food is transported and held at safe temperatures, with service equipment planned in advance.",
];

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-12 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">The house</p>
            <h1 className="display-1 mt-5 max-w-[12ch]">
              The house behind the feast.
            </h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              Ògó is a Lagos-based catering studio for hosts who care about what is on the table
              and how it is served. We cook Nigerian food with a deep respect for its origins, and
              bring a continental standard of planning to every event.
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <div className="border-l border-bronze/40 pl-6">
              <p className="font-display text-2xl italic leading-snug text-forest">
                “A banquet is not a dinner service. It is a sequence of small decisions that let
                people feel cared for.”
              </p>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                The Ògó kitchen
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <Media
              image={{
                src: "/images/banquet-table.jpg",
                alt: "Bespoke Nigerian banquet table with hand-hammered copper cloches and floral styling",
              }}
              sizes="(min-width: 768px) 58vw, 92vw"
              priority
              className="aspect-[16/10] w-full"
            />
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <p className="eyebrow">Our position</p>
            <h2 className="display-2 mt-4">Nigerian at the centre, not as a theme.</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted">
              <p>
                We are not interested in dressing Nigerian food up until it stops tasting like
                itself. The jollof should taste like jollof. The egusi should have depth. The suya
                should have heat and smoke.
              </p>
              <p>
                What we add is consistency: a kitchen that can execute the same standard for
                twenty guests or six hundred, and a service team that knows when to be present and
                when to disappear.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-ivory-deep/60">
        <div className="container-editorial py-20 md:py-24">
          <SectionHeading
            eyebrow="The philosophy"
            title="Three things we refuse to compromise."
            description="They are simple to say and difficult to do at scale. They guide how we quote, cook and serve."
          />
          <div className="mt-12 grid gap-px bg-line/80 md:grid-cols-3">
            {pillars.map((pillar, index) => (
              <article key={pillar.title} className="bg-ivory p-7 md:p-9">
                <span className="font-display text-4xl text-bronze/55">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.18em] text-bronze">
                  {pillar.label}
                </p>
                <h3 className="mt-2 font-display text-3xl text-forest">{pillar.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial py-20 md:py-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow">The kitchen</p>
            <h2 className="display-2 mt-4">A team that cooks for the room.</h2>
            <p className="mt-5 text-sm leading-7 text-muted">
              Our kitchen is led by Nigerian chefs with experience across celebration catering,
              fine dining and high-volume service. The team is briefed on the guest profile,
              dietary requirements and service sequence before every event.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              We keep the team small enough to care about detail and experienced enough to handle a
              full banquet. On the day, a service captain coordinates with your planner and venue.
            </p>
            <div className="mt-7">
              <Badge variant="bronze">Lagos-based · Serving across the city</Badge>
            </div>
          </div>

          <div className="grid gap-4 md:col-span-6 md:col-start-7 sm:grid-cols-2">
            <Media
              image={{
                src: "/images/chef-plating.jpg",
                alt: "Chef plating a West African fine dining course",
              }}
              sizes="(min-width: 768px) 30vw, 50vw"
              className="aspect-[3/4] w-full"
            />
            <Media
              image={{
                src: "/images/chef-portrait.jpg",
                alt: "Chef in a dark green coat finishing a plated course",
              }}
              sizes="(min-width: 768px) 30vw, 50vw"
              className="mt-10 aspect-[3/4] w-full"
            />
          </div>
        </div>
      </section>

      <section className="bg-forest text-ivory">
        <div className="container-editorial grid gap-12 py-20 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <p className="eyebrow text-bronze-light">Our standards</p>
            <h2 className="display-2 mt-4 text-ivory">Clarity before the first course.</h2>
            <p className="mt-5 text-sm leading-7 text-ivory/60">
              We would rather ask the awkward questions early than discover a problem on the day.
              These are the standards we hold ourselves to.
            </p>
          </div>
          <ul className="space-y-4 md:col-span-6 md:col-start-7">
            {standards.map((standard) => (
              <li
                key={standard}
                className="flex gap-4 border-b border-ivory/15 pb-4 text-sm leading-7 text-ivory/75"
              >
                <Check className="mt-1 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <span>{standard}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-editorial py-20 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-plain justify-center">Commission the house</p>
          <h2 className="display-2 mt-5">Let&apos;s talk about your occasion.</h2>
          <p className="body-lg mx-auto mt-5 max-w-2xl text-muted">
            Tell us the date, the room and the people you are hosting. We will tell you what we can
            do and what it will take.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className={cn(buttonVariants({ size: "lg" }))}>
              Request a quote
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/catering-services"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Explore services
            </Link>
          </div>
          <p className="mt-5 text-xs text-muted">
            Prefer to talk? Call {settings.phoneNumber} or message us on WhatsApp.
          </p>
        </div>
      </section>
    </>
  );
}
