import { describe, expect, it } from "vitest";

import {
  buildEnquiryWhatsAppMessage,
  buildWhatsAppUrl,
  normaliseWhatsAppNumber,
} from "@/lib/whatsapp";

describe("WhatsApp helpers", () => {
  it("converts Nigerian 0-prefixed numbers to international format", () => {
    expect(normaliseWhatsAppNumber("0803 123 4567")).toBe("2348031234567");
  });

  it("keeps already international numbers", () => {
    expect(normaliseWhatsAppNumber("+234 803 123 4567")).toBe("2348031234567");
  });

  it("builds an encoded wa.me link", () => {
    const url = buildWhatsAppUrl("+2348000000000", "Hello there");
    expect(url).toMatch(/^https:\/\/wa\.me\/2348000000000\?text=/);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe("Hello there");
  });

  it("includes the enquiry reference in the prefilled message", () => {
    const message = buildEnquiryWhatsAppMessage({
      reference: "OGO-20261126-ABC123",
      eventType: "Wedding or traditional ceremony",
      eventDate: "16 January 2027",
      guestCount: 200,
      customerName: "Adaeze",
    });
    expect(message).toContain("OGO-20261126-ABC123");
    expect(message).toContain("Guests: 200");
    expect(message).toContain("Name: Adaeze");
  });
});
