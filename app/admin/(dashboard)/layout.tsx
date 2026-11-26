import { ArrowUpRight, Inbox, LogOut } from "lucide-react";
import Link from "next/link";

import { signOutAdmin } from "@/app/admin/actions";
import { Logo } from "@/components/site/logo";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";

export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings] = await Promise.all([requireAdmin(), getSiteSettings()]);

  return (
    <div className="min-h-screen bg-ivory-soft">
      <header className="border-b border-line bg-ivory">
        <div className="mx-auto flex h-16 max-w-[92rem] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-6">
            <Logo settings={settings} />
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-muted sm:inline">
              Enquiry desk
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden max-w-[16rem] truncate text-xs text-muted md:inline">
              {session.user.email}
            </span>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 border border-forest/15 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest hover:border-forest/40"
            >
              View site
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <form action={signOutAdmin}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 border border-forest/15 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest hover:border-danger/40 hover:text-danger"
              >
                <LogOut className="h-3 w-3" aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[92rem] gap-8 px-4 py-8 md:px-8 md:py-10">
        <aside className="hidden w-52 shrink-0 lg:block">
          <nav aria-label="Dashboard">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 border-l-2 border-bronze bg-ivory px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest"
            >
              <Inbox className="h-4 w-4" aria-hidden="true" />
              Enquiries
            </Link>
          </nav>

          <div className="mt-6 border border-line bg-ivory p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
              Signed in as
            </p>
            <p className="mt-1 break-all text-xs leading-5 text-forest">{session.user.email}</p>
            <p className="mt-3 text-[10px] leading-5 text-muted">
              Statuses and notes are saved immediately. Enquiries cannot be deleted from the
              dashboard.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
