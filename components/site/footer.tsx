"use client";

import { BriefcaseBusiness, Camera, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/site/logo";
import type { SiteSettings } from "@/lib/content/types";
import { footerNavigation } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to enquire about catering for an upcoming event.",
  );

  return (
    <footer className="bg-forest text-ivory">
      <div className="container-editorial py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.8fr_1fr_1.1fr]">
          <div>
            <Logo settings={settings} variant="light" />
            <p className="mt-6 max-w-sm text-sm leading-7 text-ivory/65">{settings.description}</p>
            <div className="mt-7 flex items-center gap-3">
              {settings.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory/80 transition-colors hover:border-bronze hover:text-bronze"
                  aria-label="Ògó on Instagram"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              {settings.socialLinks
                .filter((link) => link.label.toLowerCase() === "linkedin")
                .map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory/80 transition-colors hover:border-bronze hover:text-bronze"
                    aria-label="Ògó on LinkedIn"
                  >
                    <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory/80 transition-colors hover:border-bronze hover:text-bronze"
                aria-label="Chat with Ògó on WhatsApp"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze">
              Explore
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-ivory/70">
              {footerNavigation.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-ivory">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze">
              The kitchen
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-ivory/70">
              <li>Weddings & traditional ceremonies</li>
              <li>Corporate events</li>
              <li>Private dining</li>
              <li>Celebrations & milestone parties</li>
              <li>Bulk orders & party trays</li>
            </ul>
          </div>

          <div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze">
              Contact
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-ivory/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                <span>{settings.address}</span>
              </li>
              <li>
                <a
                  href={`tel:${settings.phoneNumber.replace(/\s/g, "")}`}
                  className="flex gap-3 transition-colors hover:text-ivory"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                  <span>{settings.phoneNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="flex gap-3 transition-colors hover:text-ivory"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                  <span>{settings.contactEmail}</span>
                </a>
              </li>
              <li className="text-xs leading-6 text-ivory/50">{settings.openingHours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ivory/15 pt-6 text-[10px] uppercase tracking-[0.12em] text-ivory/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {settings.businessName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Lagos, Nigeria</span>
            <Link href="/admin/login" className="transition-colors hover:text-ivory/80">
              Staff access
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
