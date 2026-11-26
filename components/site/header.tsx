import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";

import { MobileNav } from "@/components/site/mobile-nav";
import { NavLinks } from "@/components/site/nav-links";
import { Logo } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to enquire about catering for an upcoming event.",
  );

  return (
    <>
      {settings.announcement ? (
        <div className="bg-forest-deep px-4 py-2.5 text-center text-[10px] font-medium uppercase leading-relaxed tracking-[0.12em] text-ivory/80">
          {settings.announcement}
        </div>
      ) : null}

      <header className="sticky top-0 z-50 border-b border-line/80 bg-ivory/92 backdrop-blur-md">
        <div className="container-editorial flex h-[4.5rem] items-center justify-between gap-6">
          <Logo settings={settings} />

          <NavLinks className="hidden xl:block" />

          <div className="flex items-center gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 w-11 items-center justify-center border border-forest/15 text-forest transition-colors hover:bg-forest hover:text-ivory sm:inline-flex"
              aria-label="Chat with Ògó on WhatsApp"
            >
              <MessageCircle className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
            </a>

            <Link
              href="/contact"
              className={cn(buttonVariants({ size: "md" }), "hidden sm:inline-flex")}
            >
              Request a quote
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <MobileNav settings={settings} />
          </div>
        </div>
      </header>
    </>
  );
}
