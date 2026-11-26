import type { Metadata } from "next";
import type { Prisma, QuoteStatus } from "@prisma/client";
import { ArrowRight, Inbox, Search } from "lucide-react";
import Link from "next/link";

import { QuoteStatusBadge } from "@/components/admin/status-badge";
import { prisma } from "@/lib/db";
import { formatDateTime, formatEventDate } from "@/lib/format";
import { quoteStatusLabels, quoteStatuses } from "@/lib/site";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 12;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref(input: { status?: string; q?: string; page?: number }) {
  const params = new URLSearchParams();
  if (input.status && input.status !== "ALL") params.set("status", input.status);
  if (input.q) params.set("q", input.q);
  if (input.page && input.page > 1) params.set("page", String(input.page));
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = (first(params.q) ?? "").trim().slice(0, 120);
  const rawStatus = first(params.status) ?? "ALL";
  const status = quoteStatuses.includes(rawStatus as QuoteStatus)
    ? (rawStatus as QuoteStatus)
    : "ALL";
  const rawPage = Number(first(params.page) ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const where: Prisma.QuoteRequestWhereInput = {
    ...(status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" } },
            { customerName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
            { eventLocation: { contains: q, mode: "insensitive" } },
            { eventType: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [total, quotes, grouped] = await Promise.all([
    prisma.quoteRequest.count({ where }),
    prisma.quoteRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { items: true, notes: true } } },
    }),
    prisma.quoteRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = new Map<QuoteStatus, number>(
    grouped.map((entry) => [entry.status, entry._count._all]),
  );
  const allCount = grouped.reduce((sum, entry) => sum + entry._count._all, 0);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Operations</p>
          <h1 className="display-3 mt-3">Enquiry desk</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Every website enquiry, with its menu selection and price snapshot. Update the status as
            the conversation moves.
          </p>
        </div>
        <p className="text-xs text-muted">
          <span className="font-semibold text-forest">{total}</span>{" "}
          {total === 1 ? "enquiry" : "enquiries"}
          {status !== "ALL" ? ` · ${quoteStatusLabels[status]}` : ""}
          {q ? ` · matching “${q}”` : ""}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["NEW", "REVIEWING", "QUOTATION_SENT", "ACCEPTED"] as QuoteStatus[]).map((entry) => (
          <Link
            key={entry}
            href={buildHref({ status: entry, q })}
            className={cn(
              "border p-4 transition-colors",
              status === entry
                ? "border-forest bg-forest text-ivory"
                : "border-line bg-ivory hover:border-forest/30",
            )}
          >
            <p
              className={cn(
                "text-[9px] font-semibold uppercase tracking-[0.14em]",
                status === entry ? "text-bronze-light" : "text-muted",
              )}
            >
              {quoteStatusLabels[entry]}
            </p>
            <p
              className={cn(
                "mt-1 font-display text-3xl",
                status === entry ? "text-ivory" : "text-forest",
              )}
            >
              {counts.get(entry) ?? 0}
            </p>
          </Link>
        ))}
      </div>

      <form
        action="/admin"
        method="get"
        className="mt-6 flex flex-col gap-3 border border-line bg-ivory p-3 sm:flex-row sm:items-center"
      >
        {status !== "ALL" ? <input type="hidden" name="status" value={status} /> : null}
        <label className="relative flex-1">
          <span className="sr-only">Search enquiries</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search reference, name, email, phone, venue…"
            className="h-11 w-full border border-forest/15 bg-white/70 pl-10 pr-4 text-sm text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="h-11 shrink-0 bg-forest px-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-forest-soft"
        >
          Search
        </button>
        {q ? (
          <Link
            href={buildHref({ status })}
            className="flex h-11 shrink-0 items-center px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted hover:text-forest"
          >
            Clear
          </Link>
        ) : null}
      </form>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <Link
          href={buildHref({ q })}
          className={cn(
            "shrink-0 border px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em]",
            status === "ALL"
              ? "border-forest bg-forest text-ivory"
              : "border-line bg-ivory text-muted hover:border-forest/30",
          )}
        >
          All · {allCount}
        </Link>
        {quoteStatuses.map((entry) => (
          <Link
            key={entry}
            href={buildHref({ status: entry, q })}
            className={cn(
              "shrink-0 border px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em]",
              status === entry
                ? "border-forest bg-forest text-ivory"
                : "border-line bg-ivory text-muted hover:border-forest/30",
            )}
          >
            {quoteStatusLabels[entry]} · {counts.get(entry) ?? 0}
          </Link>
        ))}
      </div>

      {quotes.length ? (
        <>
          <div className="mt-6 hidden overflow-hidden border border-line bg-ivory md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Catering enquiries</caption>
              <thead>
                <tr className="border-b border-line bg-ivory-deep/50">
                  <th scope="col" className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                    Customer
                  </th>
                  <th scope="col" className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                    Occasion
                  </th>
                  <th scope="col" className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                    Event
                  </th>
                  <th scope="col" className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                    Received
                  </th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr key={quote.id} className="group border-b border-line/60 last:border-b-0 hover:bg-ivory-soft">
                    <td className="px-4 py-4 align-top">
                      <Link href={`/admin/enquiries/${quote.id}`} className="block">
                        <span className="text-sm font-semibold text-forest group-hover:text-bronze">
                          {quote.customerName}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] tracking-wide text-muted">
                          {quote.reference}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">{quote.email}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <span className="block text-xs leading-5 text-ink/80">{quote.eventType}</span>
                      <span className="mt-1 block text-[11px] text-muted">
                        {quote.guestCount} guests · {quote.eventLocation}
                      </span>
                      <span className="mt-1 block text-[10px] text-muted">
                        {quote._count.items} dishes · {quote._count.notes} notes
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-ink/80">
                      {formatEventDate(quote.eventDate)}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <QuoteStatusBadge status={quote.status} />
                    </td>
                    <td className="px-4 py-4 align-top text-right">
                      <span className="block text-[11px] text-muted">
                        {formatDateTime(quote.createdAt)}
                      </span>
                      <Link
                        href={`/admin/enquiries/${quote.id}`}
                        className="mt-2 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest hover:text-bronze"
                      >
                        Open
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            {quotes.map((quote) => (
              <Link
                key={quote.id}
                href={`/admin/enquiries/${quote.id}`}
                className="block border border-line bg-ivory p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-forest">{quote.customerName}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">{quote.reference}</p>
                  </div>
                  <QuoteStatusBadge status={quote.status} />
                </div>
                <p className="mt-3 text-xs text-ink/80">{quote.eventType}</p>
                <p className="mt-1 text-[11px] text-muted">
                  {formatEventDate(quote.eventDate)} · {quote.guestCount} guests
                </p>
                <p className="mt-1 text-[11px] text-muted">{quote.eventLocation}</p>
              </Link>
            ))}
          </div>

          {pageCount > 1 ? (
            <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3">
              <Link
                href={buildHref({ status: status === "ALL" ? undefined : status, q, page: page - 1 })}
                aria-disabled={page <= 1}
                className={cn(
                  "border border-line bg-ivory px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em]",
                  page <= 1 ? "pointer-events-none opacity-40" : "text-forest hover:border-forest/30",
                )}
              >
                Previous
              </Link>
              <p className="text-xs text-muted">
                Page {page} of {pageCount}
              </p>
              <Link
                href={buildHref({ status: status === "ALL" ? undefined : status, q, page: page + 1 })}
                aria-disabled={page >= pageCount}
                className={cn(
                  "border border-line bg-ivory px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em]",
                  page >= pageCount
                    ? "pointer-events-none opacity-40"
                    : "text-forest hover:border-forest/30",
                )}
              >
                Next
              </Link>
            </nav>
          ) : null}
        </>
      ) : (
        <div className="mt-6 border border-line bg-ivory px-6 py-16 text-center">
          <Inbox className="mx-auto h-8 w-8 text-forest/25" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl text-forest">No enquiries here yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            {q || status !== "ALL"
              ? "Nothing matches those filters. Try clearing the search or choosing another status."
              : "New website enquiries will appear here as soon as they are submitted."}
          </p>
          {q || status !== "ALL" ? (
            <Link
              href="/admin"
              className="mt-5 inline-flex text-[10px] font-semibold uppercase tracking-[0.13em] text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze"
            >
              Show all enquiries
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
