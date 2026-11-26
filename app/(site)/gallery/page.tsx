import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { buttonVariants } from "@/components/ui/button";
import { getGalleryImages } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "A look at Ògó's work: Nigerian wedding banquets, corporate galas, live cooking stations, plated private dining and small chops, styled and served across Lagos.",
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Gallery — Ògó",
    description:
      "Nigerian wedding banquets, corporate galas, live stations and private dining from the Ògó kitchen.",
    url: "/gallery",
  },
};

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">The work</p>
            <h1 className="display-1 mt-5 max-w-[12ch]">Rooms we have fed.</h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              Tables, trays and stations from recent Ògó events. Every image is from our own
              kitchen and service team — no stock photography dressed up as our work.
            </p>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <p className="font-display text-2xl italic leading-snug text-forest">
              “The room should feel looked after before anyone notices why.”
            </p>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              Ògó service notes
            </p>
          </div>
        </div>
      </section>

      <section className="container-editorial py-12 md:py-16">
        {images.length ? (
          <GalleryGrid images={images} />
        ) : (
          <div className="border border-line bg-ivory-soft px-6 py-16 text-center">
            <h2 className="font-display text-3xl text-forest">The gallery is being updated.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
              We are preparing new images from recent events. In the meantime, tell us what you are
              planning and we will share relevant work directly.
            </p>
          </div>
        )}
      </section>

      <section className="border-t border-line bg-ivory-deep/50">
        <div className="container-editorial flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Your occasion next</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl leading-tight text-forest">
              Tell us about the room you want to fill.
            </h2>
          </div>
          <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "shrink-0")}>
            Request a quote
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
