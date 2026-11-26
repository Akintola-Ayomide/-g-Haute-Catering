import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { getSiteSettings } from "@/lib/content";
import { absoluteUrl } from "@/lib/utils";

import "./globals.css";

const playfair = localFont({
  src: [
    {
      path: "../public/fonts/playfair-display-latin.woff2",
      weight: "400 900",
      style: "normal",
    },
    {
      path: "../public/fonts/playfair-display-italic-latin.woff2",
      weight: "400 900",
      style: "italic",
    },
  ],
  variable: "--font-playfair",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

const jakarta = localFont({
  src: [
    {
      path: "../public/fonts/plus-jakarta-sans-latin.woff2",
      weight: "300 800",
      style: "normal",
    },
  ],
  variable: "--font-jakarta",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return {
    metadataBase: new URL(absoluteUrl("/")),
    title: {
      default: `${settings.businessName} — Premium Nigerian & Continental Catering in Lagos`,
      template: `%s | ${settings.shortName}`,
    },
    description: settings.description,
    applicationName: settings.businessName,
    keywords: [
      "Nigerian catering Lagos",
      "wedding catering Lagos",
      "corporate catering Nigeria",
      "private dining Lagos",
      "small chops Lagos",
      "jollof rice catering",
    ],
    authors: [{ name: settings.businessName }],
    creator: settings.businessName,
    publisher: settings.businessName,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_NG",
      siteName: settings.businessName,
      title: `${settings.businessName} — Premium Nigerian & Continental Catering`,
      description: settings.description,
      url: "/",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${settings.businessName} — Nigerian and continental catering in Lagos`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.businessName} — Premium Nigerian & Continental Catering`,
      description: settings.description,
      images: ["/opengraph-image"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: "/icon.svg",
      apple: "/icon.svg",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#122a22",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-ink antialiased">{children}</body>
    </html>
  );
}
