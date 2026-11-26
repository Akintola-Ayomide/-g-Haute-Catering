import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const [session, settings] = await Promise.all([getAdminSession(), getSiteSettings()]);

  if (session) redirect("/admin");

  const showSeedHint =
    process.env.NODE_ENV === "development" &&
    Boolean(process.env.ADMIN_SEED_EMAIL && process.env.ADMIN_SEED_PASSWORD);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-forest p-10 text-ivory lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 15%, #d6b98c 0, transparent 42%), radial-gradient(circle at 85% 80%, #ad8752 0, transparent 38%)",
          }}
          aria-hidden="true"
        />
        <div className="relative">
          <Logo settings={settings} variant="light" />
        </div>

        <div className="relative max-w-md">
          <p className="font-display text-4xl italic leading-tight text-ivory xl:text-5xl">
            “The room should feel looked after before anyone notices why.”
          </p>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-light">
            Ògó service notes
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-ivory/45">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Private staff area · Authorised access only
        </div>
      </div>

      <div className="flex flex-col justify-center px-5 py-12 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden">
            <Logo settings={settings} />
          </div>

          <div className="mt-10 lg:mt-0">
            <p className="eyebrow">Staff access</p>
            <h1 className="display-3 mt-4">Sign in to the enquiry desk.</h1>
            <p className="mt-3 text-sm leading-7 text-muted">
              Manage incoming catering enquiries, update their status and keep internal notes.
            </p>
          </div>

          <div className="mt-8 border border-line bg-ivory-soft p-6">
            <LoginForm />
          </div>

          {showSeedHint ? (
            <div className="mt-5 border border-bronze/30 bg-bronze/5 p-4 text-xs leading-6 text-muted">
              <p className="font-semibold uppercase tracking-[0.12em] text-forest">
                Local development
              </p>
              <p className="mt-1">
                Seeded admin: <span className="text-forest">{process.env.ADMIN_SEED_EMAIL}</span>
              </p>
              <p>
                Password: <span className="text-forest">{process.env.ADMIN_SEED_PASSWORD}</span>
              </p>
              <p className="mt-1 text-[11px]">
                This hint only appears in development. Change these credentials before deploying.
              </p>
            </div>
          ) : null}

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-muted hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to the public site
          </Link>
        </div>
      </div>
    </div>
  );
}
