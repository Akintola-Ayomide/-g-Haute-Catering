"use client";

import { Menu, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content/types";
import { mainNavigation } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function MobileNav({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to enquire about catering for an upcoming event.",
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-11 items-center justify-center border border-forest/15 text-forest transition-colors hover:bg-forest hover:text-ivory xl:hidden"
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="mobile-navigation"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] xl:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-forest-deep/55 backdrop-blur-[2px]"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            tabIndex={-1}
          />
          <div
            id="mobile-navigation"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="absolute right-0 top-0 flex h-full w-[min(90vw,24rem)] flex-col overflow-y-auto bg-ivory px-6 pb-8 pt-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-5">
              <span className="font-display text-2xl tracking-[0.08em] text-forest">ÒGÓ</span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center border border-forest/15 text-forest hover:bg-forest hover:text-ivory"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-6">
              <ul className="divide-y divide-line/70">
                {mainNavigation.map((link, index) => {
                  const active =
                    link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-baseline justify-between py-4 font-display text-2xl transition-colors",
                          active ? "text-bronze" : "text-forest hover:text-bronze",
                        )}
                      >
                        <span>{link.label}</span>
                        <span className="text-[10px] tracking-[0.16em] text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto space-y-4 pt-8">
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ size: "lg" }), "w-full")}
              >
                Request a quote
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), "w-full")}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp the kitchen
              </a>
              <div className="space-y-1 border-t border-line pt-5 text-xs leading-relaxed text-muted">
                <p>{settings.phoneNumber}</p>
                <p>{settings.contactEmail}</p>
                <p>{settings.openingHours}</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
