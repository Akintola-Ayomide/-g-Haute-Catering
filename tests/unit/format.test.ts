import { describe, expect, it } from "vitest";

import { formatNaira, guestRange } from "@/lib/format";

describe("format helpers", () => {
  it("formats naira amounts without decimals", () => {
    expect(formatNaira(18500)).toContain("18,500");
    expect(formatNaira(4500000)).toContain("4,500,000");
  });

  it("handles missing prices", () => {
    expect(formatNaira(null)).toBe("Price on request");
    expect(formatNaira(undefined)).toBe("Price on request");
  });

  it("formats guest ranges", () => {
    expect(guestRange(50, 300)).toBe("50–300 guests");
    expect(guestRange(20, null)).toBe("20+ guests");
  });
});
