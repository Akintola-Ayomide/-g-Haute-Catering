import { FloatingActions } from "@/components/site/floating-actions";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { StructuredData } from "@/components/site/structured-data";
import { getSiteSettings } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col pb-20 md:pb-0">
      <a
        href="#main-content"
        className="sr-only z-[100] bg-forest px-4 py-3 text-sm text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <FloatingActions settings={settings} />
      <StructuredData settings={settings} />
    </div>
  );
}
