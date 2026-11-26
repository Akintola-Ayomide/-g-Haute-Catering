import "server-only";

import type { QuoteRequest, QuoteRequestItem } from "@prisma/client";

import type { SiteSettings } from "@/lib/content/types";
import { formatEventDate, formatNaira } from "@/lib/format";
import { absoluteUrl } from "@/lib/utils";
import { buildEnquiryWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export type EmailDeliveryStatus = "sent" | "failed" | "not_configured";

export type EmailDeliveryResult = {
  business: EmailDeliveryStatus;
  customer: EmailDeliveryStatus;
};

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

function escapeHtml(value: string | null | undefined) {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function nl2br(value: string | null | undefined) {
  return escapeHtml(value).replace(/\r?\n/g, "<br />");
}

async function sendEmail(input: SendEmailInput): Promise<EmailDeliveryStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) return "not_configured";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error("[email] Resend rejected the message", response.status);
      return "failed";
    }

    return "sent";
  } catch (error) {
    console.error("[email] Delivery failed", error instanceof Error ? error.message : "unknown error");
    return "failed";
  }
}

function emailShell(input: { title: string; intro: string; body: string; footer?: string }) {
  return `
    <div style="background:#f8f4ea;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#241c17;">
      <div style="max-width:640px;margin:0 auto;background:#fffdf8;border:1px solid #e4d9c7;">
        <div style="background:#122a22;padding:28px 32px;">
          <p style="margin:0;color:#d6b98c;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;">Ògó Haute Catering</p>
          <h1 style="margin:10px 0 0;color:#fff8ef;font-family:Georgia,serif;font-size:28px;font-weight:400;line-height:1.2;">${escapeHtml(input.title)}</h1>
        </div>
        <div style="padding:32px;">
          <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#4b4239;">${input.intro}</p>
          ${input.body}
        </div>
        <div style="padding:20px 32px;border-top:1px solid #e4d9c7;color:#7a7065;font-size:12px;line-height:1.6;">
          ${input.footer ?? "This is an enquiry, not a confirmed booking. Final availability and pricing are confirmed by the Ògó team."}
        </div>
      </div>
    </div>
  `;
}

function detailRow(label: string, value: string) {
  return `<tr>
    <td style="padding:8px 0;width:150px;vertical-align:top;color:#7a7065;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">${escapeHtml(label)}</td>
    <td style="padding:8px 0;vertical-align:top;color:#241c17;font-size:14px;line-height:1.5;">${value}</td>
  </tr>`;
}

export async function sendEnquiryNotifications(input: {
  quote: QuoteRequest;
  items: QuoteRequestItem[];
  settings: SiteSettings;
}): Promise<EmailDeliveryResult> {
  const { quote, items, settings } = input;
  const eventDate = formatEventDate(quote.eventDate);
  const itemList = items.length
    ? `<ul style="margin:8px 0 0;padding-left:18px;font-size:14px;line-height:1.7;">${items
        .map(
          (item) =>
            `<li>${escapeHtml(item.nameSnapshot)}${
              item.unitPriceSnapshot
                ? ` — ${escapeHtml(formatNaira(Number(item.unitPriceSnapshot)))} (${escapeHtml(
                    item.pricingTypeSnapshot.replaceAll("_", " "),
                  )})`
                : ""
            }</li>`,
        )
        .join("")}</ul>`
    : '<span style="color:#7a7065;">No specific dishes selected.</span>';

  const details = `
    <table style="width:100%;border-collapse:collapse;">
      ${detailRow("Reference", `<strong>${escapeHtml(quote.reference)}</strong>`)}
      ${detailRow("Customer", `${escapeHtml(quote.customerName)}<br /><a href="mailto:${escapeHtml(quote.email)}">${escapeHtml(quote.email)}</a><br />${escapeHtml(quote.phone)}`)}
      ${detailRow("Occasion", escapeHtml(quote.eventType))}
      ${detailRow("Event date", escapeHtml(eventDate))}
      ${detailRow("Location", escapeHtml(quote.eventLocation))}
      ${detailRow("Guests", escapeHtml(String(quote.guestCount)))}
      ${detailRow("Package", quote.packageName ? escapeHtml(quote.packageName) : "No package selected")}
      ${detailRow("Menu selection", itemList)}
      ${detailRow("Food preferences", quote.foodPreferences ? nl2br(quote.foodPreferences) : "—")}
      ${detailRow("Dietary requirements", quote.dietaryRequirements ? nl2br(quote.dietaryRequirements) : "—")}
      ${detailRow("Budget", quote.budgetRange ? escapeHtml(quote.budgetRange) : "—")}
      ${detailRow("Additional notes", quote.additionalInstructions ? nl2br(quote.additionalInstructions) : "—")}
    </table>
  `;

  const businessHtml = emailShell({
    title: "New catering enquiry",
    intro: `A new enquiry has been received and saved to the dashboard.`,
    body: `${details}
      <p style="margin:24px 0 0;">
        <a href="${escapeHtml(absoluteUrl(`/admin/enquiries/${quote.id}`))}" style="display:inline-block;background:#122a22;color:#fff8ef;text-decoration:none;padding:12px 20px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;">Open in dashboard</a>
      </p>`,
    footer: "Reply directly to this email to contact the customer.",
  });

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildEnquiryWhatsAppMessage({
      reference: quote.reference,
      eventType: quote.eventType,
      eventDate,
      guestCount: quote.guestCount,
      customerName: quote.customerName,
    }),
  );

  const customerHtml = emailShell({
    title: "We have received your enquiry",
    intro: `Dear ${escapeHtml(quote.customerName)}, thank you for considering Ògó for your ${escapeHtml(
      quote.eventType.toLowerCase(),
    )}. Our team will review your request and come back to you with a tailored quotation.`,
    body: `
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#7a7065;">Your enquiry reference</p>
      <p style="margin:0 0 22px;font-family:Georgia,serif;font-size:26px;color:#122a22;">${escapeHtml(quote.reference)}</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Event date", escapeHtml(eventDate))}
        ${detailRow("Location", escapeHtml(quote.eventLocation))}
        ${detailRow("Guests", escapeHtml(String(quote.guestCount)))}
        ${detailRow("Package", quote.packageName ? escapeHtml(quote.packageName) : "To be discussed")}
      </table>
      <p style="margin:24px 0 0;font-size:14px;line-height:1.7;color:#4b4239;">
        If you would like to add anything, reply to this email or continue the conversation on WhatsApp.
      </p>
      <p style="margin:20px 0 0;">
        <a href="${escapeHtml(whatsappUrl)}" style="display:inline-block;background:#ad8752;color:#fff;text-decoration:none;padding:12px 20px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;">Message us on WhatsApp</a>
      </p>`,
    footer: `This is an enquiry, not a confirmed booking. Final availability and pricing are confirmed after consultation. Questions? Email ${escapeHtml(settings.contactEmail)} or call ${escapeHtml(settings.phoneNumber)}.`,
  });

  const [business, customer] = await Promise.all([
    sendEmail({
      to: process.env.BUSINESS_NOTIFICATION_EMAIL ?? settings.contactEmail,
      subject: `New enquiry ${quote.reference} — ${quote.eventType}`,
      html: businessHtml,
      replyTo: quote.email,
    }),
    sendEmail({
      to: quote.email,
      subject: `We have received your enquiry — ${quote.reference}`,
      html: customerHtml,
      replyTo: settings.contactEmail,
    }),
  ]);

  return { business, customer };
}
