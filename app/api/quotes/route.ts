import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { getMenuItems, getPackages, getSiteSettings } from "@/lib/content";
import { prisma } from "@/lib/db";
import { sendEnquiryNotifications, type EmailDeliveryResult } from "@/lib/email";
import { generateEnquiryReference } from "@/lib/quotes/reference";
import { checkRateLimit } from "@/lib/quotes/rate-limit";
import { getClientIp, hashIp, isSameOrigin, sanitiseHeaderValue } from "@/lib/security";
import { parseDateOnly, quoteFormSchema } from "@/lib/validation/quote";
import { buildEnquiryWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatEventDate } from "@/lib/format";

const MIN_FILL_TIME_MS = 3_000;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] = [...(result[key] ?? []), issue.message];
  }
  return result;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return json({ error: "This request could not be verified. Please refresh and try again." }, 403);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "We could not read that submission. Please refresh and try again." }, 400);
  }

  const parsed = quoteFormSchema.safeParse(payload);

  if (!parsed.success) {
    return json(
      {
        error: "Please check the highlighted fields and try again.",
        fieldErrors: fieldErrors(parsed.error),
      },
      422,
    );
  }

  const data = parsed.data;

  // Honeypot: a hidden field real visitors never see.
  if (data.website.trim().length > 0) {
    return json({ error: "This submission could not be verified." }, 400);
  }

  const now = Date.now();
  if (now - data.startedAt < MIN_FILL_TIME_MS) {
    return json({ error: "That was a little too quick. Please check your details and submit again." }, 400);
  }
  if (now - data.startedAt > MAX_FORM_AGE_MS) {
    return json({ error: "This form has expired. Please refresh the page and submit again." }, 400);
  }

  const eventDate = parseDateOnly(data.eventDate);
  if (!eventDate) {
    return json({ error: "Please enter a valid event date.", fieldErrors: { eventDate: ["Please enter a valid date."] } }, 422);
  }

  const ip = getClientIp(request.headers);
  const ipHash = hashIp(ip);
  const emailHash = hashIp(data.email.toLowerCase());

  const [ipLimit, emailLimit] = await Promise.all([
    checkRateLimit(`quote:ip:${ipHash}`, 5, 10 * 60),
    checkRateLimit(`quote:email:${emailHash}`, 3, 60 * 60),
  ]);

  if (!ipLimit.allowed || !emailLimit.allowed) {
    const retryAfter = Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds);
    return json(
      {
        error: "We have received several enquiries from this connection recently. Please wait a little before trying again, or message us on WhatsApp.",
        retryAfterSeconds: retryAfter,
      },
      429,
      { "Retry-After": String(retryAfter) },
    );
  }

  // Idempotency: a repeated submit of the same form returns the original enquiry.
  const existing = await prisma.quoteRequest.findUnique({
    where: { submissionKey: data.submissionKey },
    include: { items: true },
  });

  if (existing) {
    const settings = await getSiteSettings();
    const whatsappUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      buildEnquiryWhatsAppMessage({
        reference: existing.reference,
        eventType: existing.eventType,
        eventDate: formatEventDate(existing.eventDate),
        guestCount: existing.guestCount,
        customerName: existing.customerName,
      }),
    );

    return json({
      ok: true,
      id: existing.id,
      reference: existing.reference,
      whatsappUrl,
      email: { business: "not_configured", customer: "not_configured" } satisfies EmailDeliveryResult,
      duplicate: true,
    });
  }

  // Verify every selected dish against current CMS content and availability.
  const menuItems = await getMenuItems();
  const menuById = new Map(menuItems.map((item) => [item.id, item]));
  const selectedItems = [];
  const invalidItems: string[] = [];

  for (const id of Array.from(new Set(data.menuItemIds ?? []))) {
    const item = menuById.get(id);
    if (!item) {
      invalidItems.push(id);
      continue;
    }
    if (item.availability === "unavailable") {
      return json(
        {
          error: `“${item.name}” is currently unavailable. Please remove it from your selection and try again.`,
          fieldErrors: { menuItemIds: [`${item.name} is currently unavailable.`] },
        },
        409,
      );
    }
    selectedItems.push(item);
  }

  if (invalidItems.length) {
    return json(
      {
        error: "One or more selected dishes are no longer on the menu. Please refresh the page and choose again.",
        fieldErrors: { menuItemIds: ["A selected dish is no longer available."] },
      },
      409,
    );
  }

  // Verify the package against current CMS content and snapshot its price.
  const packages = data.packageSlug ? await getPackages() : [];
  const selectedPackage = data.packageSlug
    ? packages.find((pkg) => pkg.slug === data.packageSlug)
    : undefined;

  if (data.packageSlug && !selectedPackage) {
    return json(
      {
        error: "That package is no longer available. Please choose another package or continue without one.",
        fieldErrors: { packageSlug: ["This package is no longer available."] },
      },
      409,
    );
  }

  const userAgent = sanitiseHeaderValue(request.headers.get("user-agent"));

  let quote;
  let lastError: unknown;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateEnquiryReference();
    try {
      quote = await prisma.quoteRequest.create({
        data: {
          reference,
          customerName: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          eventType: data.eventType,
          eventDate,
          eventLocation: data.eventLocation,
          guestCount: data.guestCount,
          packageId: selectedPackage?.id ?? null,
          packageSlug: selectedPackage?.slug ?? null,
          packageName: selectedPackage?.name ?? null,
          packagePricingModel: selectedPackage?.pricingModel ?? null,
          packagePriceSnapshot:
            selectedPackage?.price === null || selectedPackage?.price === undefined
              ? null
              : new Prisma.Decimal(selectedPackage.price),
          packageCurrency: selectedPackage?.currency ?? "NGN",
          foodPreferences: data.foodPreferences ?? null,
          dietaryRequirements: data.dietaryRequirements ?? null,
          budgetRange: data.budgetRange ?? null,
          additionalInstructions: data.additionalInstructions ?? null,
          submissionKey: data.submissionKey,
          ipHash,
          userAgent,
          items: {
            create: selectedItems.map((item) => ({
              menuItemId: item.id,
              menuItemSlug: item.slug,
              nameSnapshot: item.name,
              categorySnapshot: item.category?.name ?? null,
              pricingTypeSnapshot: item.pricingType,
              unitPriceSnapshot:
                item.price === null ? null : new Prisma.Decimal(item.price),
              currencySnapshot: item.currency,
              availabilitySnapshot: item.availability,
              quantity: 1,
            })),
          },
        },
        include: { items: true },
      });
      break;
    } catch (error) {
      lastError = error;
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const target = Array.isArray(error.meta?.target) ? error.meta.target : [];
        if (target.includes("submissionKey")) {
          const duplicate = await prisma.quoteRequest.findUnique({
            where: { submissionKey: data.submissionKey },
          });
          if (duplicate) {
            const settings = await getSiteSettings();
            return json({
              ok: true,
              id: duplicate.id,
              reference: duplicate.reference,
              whatsappUrl: buildWhatsAppUrl(
                settings.whatsappNumber,
                buildEnquiryWhatsAppMessage({
                  reference: duplicate.reference,
                  eventType: duplicate.eventType,
                  eventDate: formatEventDate(duplicate.eventDate),
                  guestCount: duplicate.guestCount,
                  customerName: duplicate.customerName,
                }),
              ),
              email: {
                business: "not_configured",
                customer: "not_configured",
              } satisfies EmailDeliveryResult,
              duplicate: true,
            });
          }
        }
        // Otherwise the collision was on the reference; try another one.
        continue;
      }
      console.error("[quotes] Could not save enquiry", error);
      return json(
        { error: "We could not save your enquiry. Please try again, or message us on WhatsApp." },
        500,
      );
    }
  }

  if (!quote) {
    console.error("[quotes] Exhausted reference attempts", lastError);
    return json(
      { error: "We could not save your enquiry. Please try again, or message us on WhatsApp." },
      500,
    );
  }

  const settings = await getSiteSettings();
  const email = await sendEnquiryNotifications({
    quote,
    items: quote.items,
    settings,
  }).catch((): EmailDeliveryResult => ({ business: "failed", customer: "failed" }));

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildEnquiryWhatsAppMessage({
      reference: quote.reference,
      eventType: quote.eventType,
      eventDate: formatEventDate(quote.eventDate),
      guestCount: quote.guestCount,
      customerName: quote.customerName,
    }),
  );

  return json(
    {
      ok: true,
      id: quote.id,
      reference: quote.reference,
      whatsappUrl,
      email,
    },
    201,
  );
}
