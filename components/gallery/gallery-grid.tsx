"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { GalleryImage } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const categories = useMemo(
    () => Array.from(new Set(images.map((image) => image.category))).sort(),
    [images],
  );
  const [category, setCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const filtered = useMemo(
    () => (category === "All" ? images : images.filter((image) => image.category === category)),
    [category, images],
  );

  const close = useCallback(() => {
    setActiveIndex(null);
    lastFocusedRef.current?.focus();
  }, []);

  const move = useCallback(
    (direction: 1 | -1) => {
      setActiveIndex((current) => {
        if (current === null) return current;
        return (current + direction + filtered.length) % filtered.length;
      });
    },
    [filtered.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, move]);

  const active = activeIndex === null ? null : filtered[activeIndex];

  return (
    <div>
      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="group"
        aria-label="Filter gallery by category"
      >
        {["All", ...categories].map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => {
              setCategory(entry);
              setActiveIndex(null);
            }}
            aria-pressed={category === entry}
            className={cn(
              "shrink-0 border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors",
              category === entry
                ? "border-forest bg-forest text-ivory"
                : "border-forest/15 bg-transparent text-forest hover:border-forest/40",
            )}
          >
            {entry}
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted">
        <span className="font-semibold text-forest">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "image" : "images"}
        {category !== "All" ? ` in ${category}` : ""}
      </p>

      <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {filtered.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={(event) => {
              lastFocusedRef.current = event.currentTarget;
              setActiveIndex(index);
            }}
            className={cn(
              "group relative block w-full overflow-hidden bg-forest/5 text-left",
              index % 5 === 0 ? "aspect-[4/5]" : index % 3 === 0 ? "aspect-square" : "aspect-[4/3]",
            )}
            aria-label={`Open image: ${image.alt}`}
          >
            <Image
              src={image.image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/70 via-forest-deep/0 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
              <span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.15em] text-bronze-light">
                  {image.category}
                </span>
                {image.caption ? (
                  <span className="mt-1 block font-display text-lg leading-tight text-ivory">
                    {image.caption}
                  </span>
                ) : null}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-ivory/30 text-ivory opacity-0 transition-opacity group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </span>
          </button>
        ))}
      </div>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.caption ?? active.alt}
          className="fixed inset-0 z-[90] flex flex-col bg-forest-deep/95 backdrop-blur-sm animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-ivory/15 px-4 py-3 md:px-6">
            <p className="text-[10px] uppercase tracking-[0.15em] text-ivory/60">
              {active.category}
              <span className="mx-2 text-ivory/25">/</span>
              {(activeIndex ?? 0) + 1} of {filtered.length}
            </p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={close}
              className="flex h-10 w-10 items-center justify-center text-ivory/70 hover:text-ivory"
              aria-label="Close image viewer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4 py-4 md:px-16">
            <button
              type="button"
              onClick={() => move(-1)}
              className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/25 text-ivory/80 hover:bg-ivory/10 hover:text-ivory md:left-6"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative h-full max-h-[72vh] w-full max-w-5xl">
              <Image
                src={active.image.src}
                alt={active.alt}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </div>

            <button
              type="button"
              onClick={() => move(1)}
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/25 text-ivory/80 hover:bg-ivory/10 hover:text-ivory md:right-6"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {active.caption ? (
            <p className="border-t border-ivory/15 px-4 py-4 text-center font-display text-lg text-ivory/85 md:px-6">
              {active.caption}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
