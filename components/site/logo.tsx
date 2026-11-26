import Image from "next/image";
import Link from "next/link";

import type { SiteSettings } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function Logo({
  settings,
  variant = "dark",
  className,
}: {
  settings: SiteSettings;
  variant?: "dark" | "light";
  className?: string;
}) {
  const light = variant === "light";

  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label={`${settings.businessName} — home`}
    >
      {settings.logo ? (
        <span className="relative block h-10 w-28 overflow-hidden">
          <Image
            src={settings.logo.src}
            alt={settings.logo.alt || settings.businessName}
            fill
            sizes="112px"
            className={cn("object-contain object-left", light && "brightness-0 invert")}
          />
        </span>
      ) : (
        <span
          className={cn(
            "flex flex-col leading-none",
            light ? "text-ivory" : "text-forest",
          )}
        >
          <span className="font-display text-[1.85rem] tracking-[0.08em]">ÒGÓ</span>
          <span
            className={cn(
              "mt-1 text-[7px] font-semibold uppercase tracking-[0.26em]",
              light ? "text-ivory/60" : "text-forest/55",
            )}
          >
            Haute Catering
          </span>
        </span>
      )}
    </Link>
  );
}
