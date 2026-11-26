"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Loader2,
  MessageCircle,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { AvailabilityBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox, FieldError, FieldHint, Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import type { CateringPackage, MenuCategory, MenuItem } from "@/lib/content/types";
import { formatMenuPrice, formatPackagePrice, guestRange } from "@/lib/format";
import { budgetRanges, eventTypes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { quoteFormSchema } from "@/lib/validation/quote";

const clientSchema = quoteFormSchema.omit({ submissionKey: true, startedAt: true });
type ClientInput = z.input<typeof clientSchema>;
type ClientOutput = z.output<typeof clientSchema>;

type QuoteApiResponse = {
  ok?: boolean;
  id?: string;
  reference?: string;
  whatsappUrl?: string;
  email?: { business: string; customer: string };
  error?: string;
  fieldErrors?: Record<string, string[]>;
  retryAfterSeconds?: number;
};

type SuccessState = {
  reference: string;
  whatsappUrl: string;
  email: { business: string; customer: string };
  emailAddress: string;
};

function newSubmissionKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function emailMessage(status: string, email: string) {
  if (status === "sent") return `A confirmation has been sent to ${email}.`;
  if (status === "failed")
    return `Your enquiry is saved, but the confirmation email could not be delivered. Please keep your reference and use WhatsApp to continue.`;
  return `Email confirmation is not enabled on this preview, but your enquiry is saved. Use WhatsApp to continue the conversation.`;
}

export function QuoteForm({
  categories,
  items,
  packages,
}: {
  categories: MenuCategory[];
  items: MenuItem[];
  packages: CateringPackage[];
}) {
  const searchParams = useSearchParams();
  const initialPackage = searchParams.get("package") ?? "";
  const initialItems = useMemo(() => {
    const raw = [
      ...(searchParams.get("items")?.split(",") ?? []),
      ...(searchParams.get("item") ? [searchParams.get("item") as string] : []),
    ];
    const known = new Set(items.map((item) => item.id));
    return Array.from(new Set(raw.map((entry) => entry.trim()).filter((entry) => known.has(entry))));
  }, [items, searchParams]);

  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [menuQuery, setMenuQuery] = useState("");
  const [today, setToday] = useState("");
  const submissionKeyRef = useRef("");
  const startedAtRef = useRef(0);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClientInput, unknown, ClientOutput>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      eventType: undefined,
      eventDate: "",
      eventLocation: "",
      guestCount: 50,
      packageSlug: initialPackage || undefined,
      menuItemIds: initialItems,
      foodPreferences: "",
      dietaryRequirements: "",
      budgetRange: "",
      additionalInstructions: "",
      consent: false,
      website: "",
    },
  });

  useEffect(() => {
    submissionKeyRef.current = newSubmissionKey();
    startedAtRef.current = Date.now();
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  const selectedPackageSlug = watch("packageSlug");
  const selectedItemIds = watch("menuItemIds") ?? [];
  const guestCount = Number(watch("guestCount"));

  const selectedPackage = packages.find((pkg) => pkg.slug === selectedPackageSlug);

  const groupedItems = useMemo(() => {
    const term = menuQuery.trim().toLowerCase();
    return categories
      .map((category) => ({
        category,
        items: items.filter(
          (item) =>
            item.category?.slug === category.slug &&
            (!term ||
              [item.name, item.shortDescription, ...item.dietary]
                .join(" ")
                .toLowerCase()
                .includes(term)),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, items, menuQuery]);

  const selectedItems = items.filter((item) => selectedItemIds.includes(item.id));

  async function onSubmit(values: ClientOutput) {
    setServerError(null);

    if (!submissionKeyRef.current) submissionKeyRef.current = newSubmissionKey();
    if (!startedAtRef.current) startedAtRef.current = Date.now() - 10_000;

    const payload = {
      ...values,
      submissionKey: submissionKeyRef.current,
      startedAt: startedAtRef.current,
    };

    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => ({}))) as QuoteApiResponse;

      if (!response.ok) {
        if (body.fieldErrors) {
          for (const [field, messages] of Object.entries(body.fieldErrors)) {
            if (messages?.[0]) {
              setError(field as keyof ClientInput, { type: "server", message: messages[0] });
            }
          }
        }

        if (response.status === 429 && body.retryAfterSeconds) {
          const minutes = Math.max(1, Math.ceil(body.retryAfterSeconds / 60));
          setServerError(
            `${body.error ?? "Too many enquiries."} Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
          );
        } else {
          setServerError(body.error ?? "We could not submit your enquiry. Please try again.");
        }
        return;
      }

      if (!body.reference || !body.whatsappUrl) {
        setServerError(
          "Your enquiry may have been received, but we could not display a reference. Please message us on WhatsApp before resubmitting.",
        );
        return;
      }

      setSuccess({
        reference: body.reference,
        whatsappUrl: body.whatsappUrl,
        email: body.email ?? { business: "not_configured", customer: "not_configured" },
        emailAddress: values.email,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError(
        "We could not reach the server. Please check your connection and try again, or message us on WhatsApp.",
      );
    }
  }

  if (success) {
    return (
      <div className="border border-forest/15 bg-ivory-soft p-6 md:p-9" aria-live="polite">
        <div className="flex h-12 w-12 items-center justify-center border border-success/30 bg-success/10">
          <Check className="h-5 w-5 text-success" aria-hidden="true" />
        </div>
        <h2 className="display-3 mt-5">Enquiry received.</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Thank you, {success.emailAddress.split("@")[0]}. Your enquiry has been saved to our
          dashboard. This is not a confirmed booking — our team will review the request and respond
          with a tailored quotation.
        </p>

        <div className="mt-6 border border-line bg-ivory p-5">
          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted">
            Your reference
          </p>
          <p className="mt-1 font-display text-3xl tracking-tight text-forest">{success.reference}</p>
          <p className="mt-2 text-xs leading-6 text-muted">
            Keep this reference for any follow-up. It is also included in the WhatsApp message below.
          </p>
        </div>

        <div className="mt-5 space-y-2 text-sm leading-6">
          <p className="text-ink/80">{emailMessage(success.email.customer, success.emailAddress)}</p>
          {success.email.business !== "sent" ? (
            <p className="text-xs leading-6 text-muted">
              Our automated team alert may not have been delivered. Sending your reference on
              WhatsApp ensures the team sees it promptly.
            </p>
          ) : null}
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <a
            href={success.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "lg" }), "w-full")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              submissionKeyRef.current = newSubmissionKey();
              startedAtRef.current = Date.now();
              reset({
                fullName: "",
                email: "",
                phone: "",
                eventType: undefined,
                eventDate: "",
                eventLocation: "",
                guestCount: 50,
                packageSlug: undefined,
                menuItemIds: [],
                foodPreferences: "",
                dietaryRequirements: "",
                budgetRange: "",
                additionalInstructions: "",
                consent: false,
                website: "",
              });
            }}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
          >
            Send another enquiry
          </button>
        </div>

        <p className="mt-5 text-xs leading-6 text-muted">
          Need to change something? Reply to your confirmation email or quote your reference on
          WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-10">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      <fieldset className="space-y-5">
        <legend className="flex items-center gap-2 border-b border-line pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
          <span className="font-display text-base text-bronze">01</span>
          Your details
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              autoComplete="name"
              placeholder="e.g. Adaeze Okafor"
              aria-invalid={Boolean(errors.fullName)}
              {...register("fullName")}
            />
            <FieldError>{errors.fullName?.message}</FieldError>
          </div>

          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </div>

          <div>
            <Label htmlFor="phone">Phone / WhatsApp</Label>
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+234 800 000 0000"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
            <FieldError>{errors.phone?.message}</FieldError>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="flex items-center gap-2 border-b border-line pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
          <span className="font-display text-base text-bronze">02</span>
          The occasion
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="eventType">Type of occasion</Label>
            <Select
              id="eventType"
              aria-invalid={Boolean(errors.eventType)}
              defaultValue=""
              {...register("eventType")}
            >
              <option value="" disabled>
                Select an occasion
              </option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
            <FieldError>{errors.eventType?.message}</FieldError>
          </div>

          <div>
            <Label htmlFor="eventDate">Event date</Label>
            <Input
              id="eventDate"
              type="date"
              min={today || undefined}
              aria-invalid={Boolean(errors.eventDate)}
              {...register("eventDate")}
            />
            <FieldError>{errors.eventDate?.message}</FieldError>
          </div>

          <div>
            <Label htmlFor="guestCount">Expected guests</Label>
            <Input
              id="guestCount"
              type="number"
              inputMode="numeric"
              min={10}
              max={5000}
              step={1}
              aria-invalid={Boolean(errors.guestCount)}
              {...register("guestCount")}
            />
            <FieldError>{errors.guestCount?.message}</FieldError>
            <FieldHint>Minimum 10 guests. For 5,000+, contact us directly.</FieldHint>
          </div>

          <div>
            <Label htmlFor="budgetRange">Budget range</Label>
            <Select
              id="budgetRange"
              aria-invalid={Boolean(errors.budgetRange)}
              defaultValue=""
              {...register("budgetRange")}
            >
              <option value="">Prefer not to say</option>
              {budgetRanges.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </Select>
            <FieldError>{errors.budgetRange?.message}</FieldError>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="eventLocation">Venue or location</Label>
            <Input
              id="eventLocation"
              autoComplete="address-level2"
              placeholder="e.g. Ikoyi, Lagos — or the venue name"
              aria-invalid={Boolean(errors.eventLocation)}
              {...register("eventLocation")}
            />
            <FieldError>{errors.eventLocation?.message}</FieldError>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="flex items-center gap-2 border-b border-line pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
          <span className="font-display text-base text-bronze">03</span>
          Menu and package
        </legend>

        <div>
          <Label htmlFor="packageSlug">Package (optional)</Label>
          <Select id="packageSlug" defaultValue="" {...register("packageSlug")}>
            <option value="">No package — help me choose</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.slug}>
                {pkg.name} — {formatPackagePrice(pkg.price, pkg.pricingModel)}
              </option>
            ))}
          </Select>
          <FieldError>{errors.packageSlug?.message}</FieldError>
          {selectedPackage ? (
            <div className="mt-3 border border-bronze/25 bg-bronze/5 p-3 text-xs leading-6 text-muted">
              <p className="font-semibold text-forest">{selectedPackage.name}</p>
              <p className="mt-1">
                {guestRange(selectedPackage.minGuests, selectedPackage.maxGuests)} ·{" "}
                {formatPackagePrice(selectedPackage.price, selectedPackage.pricingModel)}
              </p>
              <p className="mt-1">
                A guide, not a final price. We will confirm the menu and quotation for your date.
              </p>
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Label htmlFor="menu-search" className="mb-2">
                Dishes you are considering (optional)
              </Label>
              <p className="text-xs text-muted">
                Choose any dishes you already have in mind. The kitchen will suggest the rest.
              </p>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-bronze">
              {selectedItemIds.length} selected
            </p>
          </div>

          <label className="relative mt-3 block">
            <span className="sr-only">Search dishes</span>
            <UtensilsCrossed
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="search"
              value={menuQuery}
              onChange={(event) => setMenuQuery(event.target.value)}
              placeholder="Search the menu"
              className="h-11 w-full border border-forest/15 bg-white/70 pl-10 pr-4 text-sm text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
            />
          </label>

          <div className="mt-3 max-h-80 overflow-y-auto border border-forest/15 bg-white/50">
            {groupedItems.length ? (
              groupedItems.map((group) => (
                <div key={group.category.id} className="border-b border-line/70 last:border-b-0">
                  <p className="sticky top-0 z-[1] border-b border-line/60 bg-ivory-deep/95 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-forest backdrop-blur">
                    {group.category.name}
                  </p>
                  <ul>
                    {group.items.map((item) => {
                      const unavailable = item.availability === "unavailable";
                      return (
                        <li key={item.id} className="border-b border-line/40 last:border-b-0">
                          <label
                            className={cn(
                              "flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-ivory-soft",
                              unavailable && "cursor-not-allowed opacity-55",
                            )}
                          >
                            <Checkbox
                              value={item.id}
                              disabled={unavailable}
                              className="mt-0.5"
                              {...register("menuItemIds")}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                <span className="text-sm font-medium text-forest">{item.name}</span>
                                <span className="text-[11px] text-muted">
                                  {formatMenuPrice(item.price, item.pricingType)}
                                </span>
                              </span>
                              <span className="mt-1 flex flex-wrap items-center gap-2">
                                <span className="line-clamp-1 text-xs text-muted">
                                  {item.shortDescription}
                                </span>
                                {unavailable ? (
                                  <AvailabilityBadge availability={item.availability} />
                                ) : null}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted">
                No dishes match “{menuQuery}”. Leave the selection empty and describe what you would
                like below.
              </p>
            )}
          </div>
          <FieldError>{errors.menuItemIds?.message}</FieldError>
          {selectedItems.length ? (
            <p className="mt-2 text-xs leading-6 text-muted">
              Selected: {selectedItems.map((item) => item.name).join(", ")}.
            </p>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="flex items-center gap-2 border-b border-line pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
          <span className="font-display text-base text-bronze">04</span>
          Anything else
        </legend>

        <div>
          <Label htmlFor="foodPreferences">Food preferences</Label>
          <Textarea
            id="foodPreferences"
            rows={3}
            placeholder="Favourite dishes, flavours, service style, drinks…"
            {...register("foodPreferences")}
          />
          <FieldError>{errors.foodPreferences?.message}</FieldError>
        </div>

        <div>
          <Label htmlFor="dietaryRequirements">Dietary requirements or allergies</Label>
          <Textarea
            id="dietaryRequirements"
            rows={3}
            placeholder="Please list any allergies, intolerances or dietary needs, including guests with severe allergies."
            {...register("dietaryRequirements")}
          />
          <FieldError>{errors.dietaryRequirements?.message}</FieldError>
        </div>

        <div>
          <Label htmlFor="additionalInstructions">Additional notes</Label>
          <Textarea
            id="additionalInstructions"
            rows={4}
            placeholder="Venue access, timings, planner details, cultural requirements, anything we should know."
            {...register("additionalInstructions")}
          />
          <FieldError>{errors.additionalInstructions?.message}</FieldError>
        </div>
      </fieldset>

      <div className="space-y-4 border-t border-line pt-6">
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-muted">
          <Checkbox aria-invalid={Boolean(errors.consent)} {...register("consent")} />
          <span>
            I agree that Ògó may contact me about this enquiry. I understand this is a request for a
            quotation, not a confirmed booking.
          </span>
        </label>
        <FieldError>{errors.consent?.message}</FieldError>

        {serverError ? (
          <div
            role="alert"
            className="border border-danger/25 bg-danger/5 px-4 py-3 text-sm leading-6 text-danger"
          >
            {serverError}
          </div>
        ) : null}

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending enquiry
            </>
          ) : (
            <>
              Send enquiry
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="flex items-start gap-2 text-[11px] leading-5 text-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden="true" />
          Your details are used only to respond to this enquiry. We do not sell or share your
          information. Submitting does not confirm a booking or lock in prices.
        </p>
      </div>

      <div className="border border-line bg-ivory-soft p-5">
        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-forest">
          Your enquiry so far
        </p>
        <dl className="mt-3 space-y-2 text-xs leading-6">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Package</dt>
            <dd className="text-right text-forest">{selectedPackage?.name ?? "Help me choose"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Dishes</dt>
            <dd className="text-right text-forest">{selectedItemIds.length || "None yet"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Guests</dt>
            <dd className="text-right text-forest">
              {Number.isFinite(guestCount) && guestCount > 0 ? guestCount : "—"}
            </dd>
          </div>
        </dl>
        <p className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-[11px] leading-5 text-muted">
          <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden="true" />
          Final availability and pricing are confirmed in writing by the Ògó team.
        </p>
      </div>

      <p className="text-center text-xs text-muted">
        Prefer to talk?{" "}
        <Link href="/catering-services" className="link-underline text-forest">
          Explore our services
        </Link>{" "}
        or message us on WhatsApp.
        <ArrowUpRight className="ml-1 inline h-3 w-3 text-bronze" aria-hidden="true" />
      </p>
    </form>
  );
}
