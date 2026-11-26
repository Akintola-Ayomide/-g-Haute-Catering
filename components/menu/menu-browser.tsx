"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";

import { MenuCard } from "@/components/site/menu-card";
import { Checkbox } from "@/components/ui/form-controls";
import type { MenuCategory, MenuItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function MenuBrowser({
  categories,
  items,
}: {
  categories: MenuCategory[];
  items: MenuItem[];
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [hideUnavailable, setHideUnavailable] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    return items.filter((item) => {
      if (category !== "all" && item.category?.slug !== category) return false;
      if (hideUnavailable && item.availability === "unavailable") return false;
      if (!term) return true;

      const haystack = [
        item.name,
        item.shortDescription,
        item.description,
        item.category?.name,
        ...item.dietary,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [category, hideUnavailable, items, query]);

  const activeCategory = categories.find((entry) => entry.slug === category);
  const hasFilters = category !== "all" || query.trim().length > 0 || hideUnavailable;

  function clearFilters() {
    setCategory("all");
    setQuery("");
    setHideUnavailable(false);
  }

  return (
    <div>
      <div className="border-y border-line bg-ivory-soft">
        <div className="container-editorial py-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
                role="group"
                aria-label="Filter menu by category"
              >
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  aria-pressed={category === "all"}
                  className={cn(
                    "shrink-0 border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors",
                    category === "all"
                      ? "border-forest bg-forest text-ivory"
                      : "border-forest/15 bg-transparent text-forest hover:border-forest/40",
                  )}
                >
                  All dishes
                </button>
                {categories.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setCategory(entry.slug)}
                    aria-pressed={category === entry.slug}
                    className={cn(
                      "shrink-0 border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors",
                      category === entry.slug
                        ? "border-forest bg-forest text-ivory"
                        : "border-forest/15 bg-transparent text-forest hover:border-forest/40",
                    )}
                  >
                    {entry.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="relative block min-w-0 sm:w-64">
                  <span className="sr-only">Search the menu</span>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search dishes"
                    className="h-11 w-full border border-forest/15 bg-white/70 pl-10 pr-9 text-sm text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-muted hover:text-forest"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 border border-forest/15 bg-white/70 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.11em] text-forest">
                  <Checkbox
                    checked={hideUnavailable}
                    onChange={(event) => setHideUnavailable(event.target.checked)}
                  />
                  Hide unavailable
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
              <p>
                <span className="font-semibold text-forest">{filtered.length}</span>{" "}
                {filtered.length === 1 ? "dish" : "dishes"}
                {activeCategory ? ` in ${activeCategory.name}` : " on the menu"}
              </p>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
                >
                  <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="container-editorial py-12 md:py-16">
        {activeCategory?.description ? (
          <p className="mb-8 max-w-2xl text-sm leading-7 text-muted">
            {activeCategory.description}
          </p>
        ) : null}

        {filtered.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, index) => (
              <MenuCard key={item.id} item={item} priority={index < 3} />
            ))}
          </div>
        ) : (
          <div className="border border-line bg-ivory-soft px-6 py-16 text-center">
            <h2 className="font-display text-3xl text-forest">No dishes match those filters.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
              Try a different category or search term, or tell us what you are looking for and we
              will suggest something from the kitchen.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 text-[10px] font-semibold uppercase tracking-[0.13em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
            >
              Show the full menu
            </button>
          </div>
        )}

        <div className="mt-10 border-t border-line pt-6 text-xs leading-6 text-muted">
          <p>
            Menu prices are guide prices in Nigerian naira and may change with market availability.
            Dishes marked unavailable cannot be selected in an enquiry. A dish marked available is
            not guaranteed for every event date; final availability is confirmed by the kitchen.
          </p>
          <p className="mt-2">
            Allergen and dietary information is indicative. Please tell us about severe allergies in
            your enquiry so the kitchen can advise properly.
          </p>
        </div>
      </div>
    </div>
  );
}
