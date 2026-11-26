import { describe, expect, it } from "vitest";

import { generateEnquiryReference } from "@/lib/quotes/reference";

describe("enquiry references", () => {
  it("contains a UTC date and a random suffix", () => {
    const reference = generateEnquiryReference(new Date("2026-11-26T10:00:00Z"));
    expect(reference).toMatch(/^OGO-20261126-[0-9A-F]{8}$/);
  });

  it("generates different suffixes", () => {
    const now = new Date("2026-11-26T10:00:00Z");
    const first = generateEnquiryReference(now);
    const second = generateEnquiryReference(now);
    expect(first).not.toBe(second);
  });
});
