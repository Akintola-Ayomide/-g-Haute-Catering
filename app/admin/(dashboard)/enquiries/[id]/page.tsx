import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarDays,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoteForm } from "@/components/admin/note-form";
import { StatusForm } from "@/components/admin/status-form";
import { QuoteStatusBadge } from "@/components/admin/status-badge";
import { AvailabilityBadge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatDateTime, formatEventDate, formatNaira } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const instant = false;

export const metadata: Metadata = {
  title: "Enquiry detail",
  robots: { index: false, follow: false },
};

function DetailRow({
  icon,
  label,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 border-b border-line/60 py-3 last:border-b-0">
      {icon ? <span className="mt-0.5 text-bronze">{icon}</span> : null}
      <div className="min-w-0 flex-1">
        <dt className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm leading-6 text-ink">{children}</dd>
      </div>
    </div>
  );
}

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const quote = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true, email: true } } },
      },
    },
  });

  if (!quote) notFound();

  const whatsappUrl = buildWhatsAppUrl(
    quote.phone,
    `Hello ${quote.customerName}, this is Ògó Haute Catering regarding your enquiry ${quote.reference}.`,
  );

  return (
    <div>
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-muted hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All enquiries
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-mono text-xs tracking-wide text-bronze">{quote.reference}</p>
          <h1 className="display-3 mt-2">{quote.customerName}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
            <QuoteStatusBadge status={quote.status} />
            <span>Received {formatDateTime(quote.createdAt)}</span>
            <span>Last updated {formatDateTime(quote.updatedAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 bg-[#1f7a4d] px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#18663f]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            WhatsApp
          </a>
          <a
            href={`mailto:${quote.email}?subject=${encodeURIComponent(`Your Ògó enquiry ${quote.reference}`)}`}
            className="inline-flex h-10 items-center gap-2 border border-forest/20 px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest hover:border-forest/50"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Email
          </a>
          <a
            href={`tel:${quote.phone.replace(/\s/g, "")}`}
            className="inline-flex h-10 items-center gap-2 border border-forest/20 px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest hover:border-forest/50"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Call
          </a>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="border border-line bg-ivory p-5 md:p-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              The occasion
            </h2>
            <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
              <DetailRow icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />} label="Event date">
                {formatEventDate(quote.eventDate)}
              </DetailRow>
              <DetailRow icon={<Users className="h-4 w-4" aria-hidden="true" />} label="Guest count">
                {quote.guestCount} guests
              </DetailRow>
              <DetailRow icon={<MapPin className="h-4 w-4" aria-hidden="true" />} label="Venue / location">
                {quote.eventLocation}
              </DetailRow>
              <DetailRow label="Occasion type">{quote.eventType}</DetailRow>
              <DetailRow label="Budget range">{quote.budgetRange ?? "Not provided"}</DetailRow>
              <DetailRow label="Package">
                {quote.packageName ? (
                  <>
                    {quote.packageName}
                    {quote.packagePriceSnapshot ? (
                      <span className="ml-1 text-muted">
                        · {formatNaira(Number(quote.packagePriceSnapshot))} snapshot
                      </span>
                    ) : null}
                  </>
                ) : (
                  "No package selected"
                )}
              </DetailRow>
            </dl>
          </section>

          <section className="border border-line bg-ivory p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
                <UtensilsCrossed className="h-4 w-4 text-bronze" aria-hidden="true" />
                Menu selection
              </h2>
              <p className="text-[10px] text-muted">{quote.items.length} dishes</p>
            </div>

            {quote.items.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[32rem] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line">
                      <th scope="col" className="py-2 pr-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Dish
                      </th>
                      <th scope="col" className="px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Category
                      </th>
                      <th scope="col" className="px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Price snapshot
                      </th>
                      <th scope="col" className="px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Availability
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {quote.items.map((item) => (
                      <tr key={item.id} className="border-b border-line/60 last:border-b-0">
                        <td className="py-3 pr-3 align-top">
                          <p className="text-sm text-forest">{item.nameSnapshot}</p>
                          <p className="mt-0.5 text-[10px] text-muted">
                            Qty {item.quantity} · {item.pricingTypeSnapshot.replaceAll("_", " ")}
                          </p>
                        </td>
                        <td className="px-3 py-3 align-top text-xs text-muted">
                          {item.categorySnapshot ?? "—"}
                        </td>
                        <td className="px-3 py-3 align-top text-xs text-ink/80">
                          {item.unitPriceSnapshot
                            ? formatNaira(Number(item.unitPriceSnapshot))
                            : "On request"}
                        </td>
                        <td className="px-3 py-3 align-top">
                          {item.availabilitySnapshot ? (
                            <AvailabilityBadge
                              availability={
                                item.availabilitySnapshot as
                                  | "available"
                                  | "limited"
                                  | "unavailable"
                                  | "seasonal"
                              }
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">No specific dishes were selected.</p>
            )}

            <p className="mt-4 border-t border-line pt-3 text-[10px] leading-5 text-muted">
              Prices and availability above are snapshots taken when the enquiry was submitted. They
              are not a quotation and may have changed since.
            </p>
          </section>

          <section className="border border-line bg-ivory p-5 md:p-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              Customer notes
            </h2>
            <dl className="mt-3">
              <DetailRow label="Food preferences">
                <span className="whitespace-pre-line">{quote.foodPreferences ?? "Not provided"}</span>
              </DetailRow>
              <DetailRow label="Dietary requirements & allergies">
                <span className="whitespace-pre-line">
                  {quote.dietaryRequirements ?? "Not provided"}
                </span>
              </DetailRow>
              <DetailRow label="Additional instructions">
                <span className="whitespace-pre-line">
                  {quote.additionalInstructions ?? "Not provided"}
                </span>
              </DetailRow>
            </dl>
          </section>

          <section className="border border-line bg-ivory p-5 md:p-6">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              Internal notes
            </h2>
            <div className="mt-4">
              <NoteForm id={quote.id} />
            </div>

            {quote.notes.length ? (
              <ol className="mt-6 space-y-4 border-t border-line pt-5">
                {quote.notes.map((note) => (
                  <li key={note.id} className="border-l-2 border-bronze/30 pl-4">
                    <p className="text-sm leading-6 text-ink/85 whitespace-pre-line">{note.body}</p>
                    <p className="mt-1 text-[10px] text-muted">
                      {note.author.name || note.author.email} · {formatDateTime(note.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
                No internal notes yet. Status changes are logged here automatically.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="border border-line bg-ivory p-5">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              Update status
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted">
              Changing the status writes a timestamped note to the record.
            </p>
            <div className="mt-4">
              <StatusForm id={quote.id} status={quote.status} />
            </div>
          </section>

          <section className="border border-line bg-ivory p-5">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              Customer
            </h2>
            <dl className="mt-2">
              <DetailRow label="Name">{quote.customerName}</DetailRow>
              <DetailRow label="Email">
                <a href={`mailto:${quote.email}`} className="break-all hover:text-bronze">
                  {quote.email}
                </a>
              </DetailRow>
              <DetailRow label="Phone">
                <a href={`tel:${quote.phone.replace(/\s/g, "")}`} className="hover:text-bronze">
                  {quote.phone}
                </a>
              </DetailRow>
              <DetailRow label="Source">{quote.source}</DetailRow>
            </dl>
          </section>

          <section className="border border-line bg-ivory p-5">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
              Record
            </h2>
            <dl className="mt-2">
              <DetailRow label="Enquiry ID">
                <span className="font-mono text-[11px]">{quote.id}</span>
              </DetailRow>
              <DetailRow label="Reference">
                <span className="font-mono text-[11px]">{quote.reference}</span>
              </DetailRow>
              <DetailRow label="IP fingerprint">
                <span className="font-mono text-[11px]">{quote.ipHash ?? "Not captured"}</span>
              </DetailRow>
              <DetailRow label="User agent">
                <span className="text-[11px] text-muted">{quote.userAgent ?? "Not captured"}</span>
              </DetailRow>
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-[10px] leading-5 text-muted">
              IP addresses are stored only as a salted hash for abuse investigation. Enquiries are
              retained for business records and cannot be deleted here.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
