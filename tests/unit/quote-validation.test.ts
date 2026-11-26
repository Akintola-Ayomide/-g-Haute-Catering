import { describe, expect, it } from "vitest";

import { parseDateOnly, quoteFormSchema } from "@/lib/validation/quote";

function inDays(days: number) {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + days);
  return now.toISOString().slice(0, 10);
}

const validPayload = () => ({
  fullName: "Adaeze Okafor",
  email: "adaeze@example.com",
  phone: "+234 803 123 4567",
  eventType: "Wedding or traditional ceremony",
  eventDate: inDays(30),
  eventLocation: "Victoria Island, Lagos",
  guestCount: 200,
  menuItemIds: ["menu-smoky-jollof"],
  consent: true,
  website: "",
  submissionKey: "0f8fad5b-d9cb-469f-a165-70867728950e",
  startedAt: Date.now() - 10_000,
});

describe("quote validation", () => {
  it("parses date-only strings safely", () => {
    expect(parseDateOnly("2027-01-16")?.toISOString().slice(0, 10)).toBe("2027-01-16");
    expect(parseDateOnly("2027-02-30")).toBeNull();
    expect(parseDateOnly("16/01/2027")).toBeNull();
  });

  it("accepts a complete enquiry", () => {
    const result = quoteFormSchema.safeParse(validPayload());
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.menuItemIds).toEqual(["menu-smoky-jollof"]);
      expect(result.data.guestCount).toBe(200);
    }
  });

  it("rejects missing consent and invalid dates", () => {
    const result = quoteFormSchema.safeParse({
      ...validPayload(),
      consent: false,
      eventDate: inDays(-5),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((issue) => String(issue.path[0]));
      expect(fields).toContain("consent");
      expect(fields).toContain("eventDate");
    }
  });

  it("rejects guest counts outside the supported range", () => {
    const tooSmall = quoteFormSchema.safeParse({ ...validPayload(), guestCount: 4 });
    const tooLarge = quoteFormSchema.safeParse({ ...validPayload(), guestCount: 9000 });
    expect(tooSmall.success).toBe(false);
    expect(tooLarge.success).toBe(false);
  });

  it("rejects invalid submission keys", () => {
    const result = quoteFormSchema.safeParse({
      ...validPayload(),
      submissionKey: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });
});
