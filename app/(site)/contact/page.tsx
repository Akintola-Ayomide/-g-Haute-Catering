import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Suspense } from "react";

import { QuoteForm } from "@/components/quotes/quote-form";
import { getMenuCategories, getMenuItems, getPackages, getSiteSettings } from "@/lib/content";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact & Request a Quote",
  description:
    "Request a catering quote from Ògó for your wedding, corporate event, private dinner or celebration in Lagos. Tell us your date, venue and guest count.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Request a Quote — Ògó",
    description:
      "Tell us about your occasion and the Ògó team will respond with a tailored catering quotation.",
    url: "/contact",
  },
};

const steps = [
  {
    title: "You send the details",
    body: "Date, venue, guest count and any dishes or package you already have in mind. The more context, the better the first response.",
  },
  {
    title: "We review the brief",
    body: "Our team checks availability for your date and the practical requirements of the venue. We may ask a few questions.",
  },
  {
    title: "You receive a quotation",
    body: "A written quotation setting out the proposed menu, service, inclusions and costs. Nothing is confirmed until you accept it.",
  },
];

const faqs = [
  {
    question: "How far in advance should I book?",
    answer:
      "For weddings and large events, three to six months is comfortable. For private dining and smaller celebrations, two to four weeks is usually enough. Peak December dates can book earlier. Send an enquiry even if your date is close — we will tell you honestly whether we can help.",
  },
  {
    question: "Is the guide price the final price?",
    answer:
      "No. Menu prices and package prices are guides. The final quotation depends on your chosen menu, guest count, venue, service style, staffing and equipment. We confirm everything in writing before a booking is agreed.",
  },
  {
    question: "Do you cater outside Lagos?",
    answer:
      "Our full-service team is based in Lagos and regularly works across the city. For events elsewhere in Nigeria, we can discuss travel, staffing and equipment as part of the quotation.",
  },
  {
    question: "Can you handle allergies and dietary requirements?",
    answer:
      "Yes, within reason. Tell us about severe allergies in the enquiry so the kitchen can advise properly. We document requirements and brief the service team, but our kitchen handles common allergens, so we cannot guarantee an allergen-free environment.",
  },
  {
    question: "What does submitting an enquiry commit me to?",
    answer:
      "Nothing. An enquiry is a request for information and a quotation. It does not reserve your date or confirm a booking. A booking is only confirmed once both sides agree the written quotation and any deposit terms.",
  },
];

export default async function ContactPage() {
  const [settings, categories, items, packages] = await Promise.all([
    getSiteSettings(),
    getMenuCategories(),
    getMenuItems(),
    getPackages(),
  ]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Ògó, I would like to discuss catering for an upcoming event.",
  );

  return (
    <>
      <section className="border-b border-line bg-ivory-soft">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-end md:py-24">
          <div className="md:col-span-8">
            <p className="eyebrow">Commission the house</p>
            <h1 className="display-1 mt-5 max-w-[13ch]">Tell us about the occasion.</h1>
            <p className="body-lg mt-7 max-w-2xl text-muted">
              Share the date, the room and the people you are hosting. We will tell you what we can
              do, what it will take, and whether we are the right kitchen for it.
            </p>
          </div>
          <div className="md:col-span-4">
            <div className="border-l border-bronze/40 pl-6">
              <p className="font-display text-2xl italic leading-snug text-forest">
                “A good enquiry is a conversation, not a form.”
              </p>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                The Ògó team
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial grid gap-12 py-12 md:grid-cols-12 md:py-16">
        <aside className="md:col-span-4">
          <div className="space-y-8">
            <div>
              <p className="eyebrow">Direct lines</p>
              <ul className="mt-5 space-y-4 text-sm">
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3"
                  >
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                    <span>
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                        WhatsApp
                      </span>
                      <span className="mt-0.5 block text-forest group-hover:text-bronze">
                        {settings.phoneNumber}
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`tel:${settings.phoneNumber.replace(/\s/g, "")}`} className="group flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                    <span>
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Telephone
                      </span>
                      <span className="mt-0.5 block text-forest group-hover:text-bronze">
                        {settings.phoneNumber}
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className="group flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                    <span>
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Email
                      </span>
                      <span className="mt-0.5 block break-all text-forest group-hover:text-bronze">
                        {settings.contactEmail}
                      </span>
                    </span>
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                  <span>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Studio
                    </span>
                    <span className="mt-0.5 block leading-6 text-forest">{settings.address}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-bronze" aria-hidden="true" />
                  <span>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Hours
                    </span>
                    <span className="mt-0.5 block leading-6 text-forest">{settings.openingHours}</span>
                  </span>
                </li>
              </ul>
            </div>

            <div className="border-t border-line pt-6">
              <p className="eyebrow">What happens next</p>
              <ol className="mt-5 space-y-5">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="font-display text-2xl leading-none text-bronze/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-forest">{step.title}</p>
                      <p className="mt-1 text-xs leading-6 text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-line bg-ivory-soft p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                A note on availability
              </p>
              <p className="mt-2 text-xs leading-6 text-muted">
                Menu prices, package prices and dish availability are updated by the kitchen but
                remain guides. Your date is only held once a written quotation is accepted.
              </p>
            </div>
          </div>
        </aside>

        <div className="md:col-span-8">
          <div className="border border-forest/15 bg-ivory-soft p-5 md:p-8">
            <div className="mb-8 border-b border-line pb-6">
              <p className="eyebrow">Enquiry form</p>
              <h2 className="mt-3 font-display text-3xl text-forest md:text-4xl">
                Request a quotation.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                Fields marked by validation are required. You can leave the menu selection empty and
                tell us what you like in the notes.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="space-y-4" aria-hidden="true">
                  <div className="h-12 animate-pulse bg-ivory-deep/70" />
                  <div className="h-12 animate-pulse bg-ivory-deep/70" />
                  <div className="h-12 animate-pulse bg-ivory-deep/70" />
                  <div className="h-32 animate-pulse bg-ivory-deep/70" />
                  <p className="text-sm text-muted">Loading the enquiry form…</p>
                </div>
              }
            >
              <QuoteForm categories={categories} items={items} packages={packages} />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ivory-deep/50">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-4">
            <p className="eyebrow">Before you ask</p>
            <h2 className="display-2 mt-4">A few honest answers.</h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              If your question is not here, send it with your enquiry or message us on WhatsApp. We
              would rather answer it early.
            </p>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <div className="divide-y divide-line border-y border-line">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left font-display text-xl text-forest marker:content-none">
                    {faq.question}
                    <span className="mt-1 text-bronze transition-transform group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
