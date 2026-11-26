import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { MenuBrowser } from "@/components/menu/menu-browser";
import { Media } from "@/components/site/media";
import { buttonVariants } from "@/components/ui/button";
import { getMenuCategories, getMenuItems } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Menu",
  description:
    "Explore Ògó's Nigerian and continental catering menu: firewood jollof, soups and swallows, grills, small chops, desserts and drinks. Prices and availability are updated by our kitchen.",
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "The Ògó Menu",
    description:
      "Nigerian and continental dishes for weddings, corporate events, private dining and celebrations in Lagos.",
    url: "/menu",
  },
};

export default async function MenuPage() {
  const [categories, items] = await Promise.all([getMenuCategories(), getMenuItems()]);

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-7">
            <p className="eyebrow">Seasonal · updated by the kitchen</p>
            <h1 className="display-1 mt-5 max-w-[12ch]">The culinary collection.</h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              A working menu, not a museum piece. Dishes move with the season and the market, and
              availability is updated by the kitchen. Use the filters to find what you are looking
              for, then include it in your enquiry.
            </p>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <Media
              image={{
                src: "/images/jollof-platter.jpg",
                alt: "Golden platter of smoky jollof rice with grilled prawns and plantain",
              }}
              sizes="(min-width: 768px) 32vw, 92vw"
              priority
              className="aspect-[4/3] w-full"
            />
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-3 text-[10px] uppercase tracking-[0.12em] text-muted">
              <span>{items.length} dishes</span>
              <span>{categories.length} categories</span>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && items.length > 0 ? (
        <MenuBrowser categories={categories} items={items} />
      ) : (
        <div className="container-editorial py-20 text-center">
          <h2 className="display-2">The menu is being updated.</h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted">
            Our kitchen is refreshing the menu. Please send an enquiry and we will share the current
            selection directly.
          </p>
          <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "mt-7")}>
            Request a quote
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <section className="border-t border-line bg-ivory-deep/50">
        <div className="container-editorial flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Cannot decide?</p>
            <h2 className="mt-3 font-display text-3xl text-forest">
              Tell us what your guests love and we will build the menu.
            </h2>
          </div>
          <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "shrink-0")}>
            Start an enquiry
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
