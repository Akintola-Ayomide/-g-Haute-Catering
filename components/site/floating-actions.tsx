import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/content/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function FloatingActions({ settings }: { settings: SiteSettings }) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to enquire about catering for an upcoming event.",
  );

  return (
    <>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-[0_16px_40px_-12px_rgba(31,122,77,0.55)] transition-transform hover:-translate-y-0.5 md:flex"
        aria-label="Chat with Ògó on WhatsApp"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 px-3 pt-2.5 backdrop-blur-md md:hidden safe-bottom">
        <div className="grid grid-cols-2 gap-2">
          <Link href="/contact" className={cn(buttonVariants({ size: "md" }), "w-full")}>
            Request a quote
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "md" }), "w-full")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
