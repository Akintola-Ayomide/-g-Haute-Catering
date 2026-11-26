import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { Media } from "@/components/site/media";
import { PackageCard } from "@/components/site/package-card";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPackages, getSiteSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catering Packages",
  description:
    "Explore Ògó catering packages for weddings, corporate events, private dining, celebrations and party trays in Lagos. Guide prices, guest ranges and inclusions.",
  alternates: { canonical: "/packages" },
  openGraph: {
    title: "Catering Packages — Ògó",
    description:
      "Curated Nigerian and continental catering packages for weddings, corporate events, private dining and celebrations in Lagos.",
    url: "/packages",
  },
};

const comparison = [
  {
    label: "Best for",
    owambe: "Family celebrations and mid-sized weddings",
    signature: "Grand weddings and milestone events",
    private: "Intimate dinners at home",
  },
  {
    label: "Typical guest range",
    owambe: "50–300",
    signature: "100–600",
    private: "6–24",
  },
  {
    label: "Service style",
    owambe: "Buffet with live stations",
    signature: "Plated courses and buffet",
    private: "Chef-led plated menu",
  },
  {
    label: "Service team",
    owambe: "Included",
    signature: "Included, with captain",
    private: "Included",
  },
];

export default async function PackagesPage() {
  const [packages, settings] = await Promise.all([getPackages(), getSiteSettings()]);

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">Considered from the first course</p>
            <h1 className="display-1 mt-5 max-w-[13ch]">A package for every kind of gathering.</h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              Our packages are starting points, not fixed boxes. Each one sets a guest range, a
              service style and a guide price; the menu and details are then shaped around your
              occasion.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={cn(buttonVariants({ size: "lg" }))}>
                Request a quote
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/menu"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Browse the menu
              </Link>
            </div>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <Media
              image={{
                src: "/images/wedding-table.jpg",
                alt: "Luxury Nigerian wedding table styled in forest green and bronze",
              }}
              sizes="(min-width: 768px) 32vw, 92vw"
              priority
              className="aspect-[4/5] w-full"
            />
            <p className="mt-3 text-[10px] uppercase tracking-[0.13em] text-muted">
              Guide prices updated by the kitchen
            </p>
          </div>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <SectionHeading
          eyebrow="The collection"
          title="Choose a starting point."
          description="Prices are guides per guest or per event and exclude venue hire, alcohol and any third-party equipment unless stated. Every quotation is confirmed in writing."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} featured={pkg.featured} />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-ivory-deep/60">
        <div className="container-editorial py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow">Compare</p>
              <h2 className="display-2 mt-4">A quick view.</h2>
              <p className="mt-4 text-sm leading-7 text-muted">
                Three of our most requested packages, side by side. For a fuller comparison, or a
                package that sits between two, speak to us directly.
              </p>
            </div>
            <div className="overflow-x-auto md:col-span-7 md:col-start-6">
              <table className="w-full min-w-[34rem] border-collapse text-left">
                <caption className="sr-only">Comparison of three catering packages</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th scope="col" className="py-3 pr-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                      &nbsp;
                    </th>
                    <th scope="col" className="px-3 py-3 font-display text-lg text-forest">
                      Owambe Table
                    </th>
                    <th scope="col" className="px-3 py-3 font-display text-lg text-forest">
                      Signature Banquet
                    </th>
                    <th scope="col" className="px-3 py-3 font-display text-lg text-forest">
                      Private Dining
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.label} className="border-b border-line/70 align-top">
                      <th
                        scope="row"
                        className="py-4 pr-4 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted"
                      >
                        {row.label}
                      </th>
                      <td className="px-3 py-4 text-sm leading-6 text-ink/80">{row.owambe}</td>
                      <td className="px-3 py-4 text-sm leading-6 text-ink/80">{row.signature}</td>
                      <td className="px-3 py-4 text-sm leading-6 text-ink/80">{row.private}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-16 md:py-24">
        <div className="grid gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <p className="eyebrow">What is always included</p>
            <h2 className="display-2 mt-4">The standard behind every package.</h2>
            <p className="mt-5 text-sm leading-7 text-muted">
              Whichever package you choose, the practical foundations are the same. The quotation
              sets out exactly what is included, what is not, and what depends on your venue.
            </p>
          </div>
          <ul className="grid gap-4 md:col-span-6 md:col-start-7 sm:grid-cols-2">
            {[
              "A named point of contact",
              "Written quotation and menu",
              "Allergen and dietary briefing",
              "Service timing plan",
              "Food safety and holding plan",
              "Clear-down after service",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-ink/80">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-forest text-ivory">
        <div className="container-editorial flex flex-col items-start justify-between gap-8 py-14 md:flex-row md:items-center md:py-16">
          <div>
            <p className="eyebrow text-bronze-light">Not sure which package fits?</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight text-ivory md:text-4xl">
              Tell us the date and the room. We will tell you what we would do.
            </h2>
            <p className="mt-3 text-sm text-ivory/55">
              Call {settings.phoneNumber} or send an enquiry — no obligation.
            </p>
          </div>
          <Link
            href="/contact"
            className={cn(buttonVariants({ variant: "bronze", size: "lg" }), "shrink-0")}
          >
            Start an enquiry
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
