import { describe, expect, it } from "vitest";

import { hashIp, isSameOrigin, safeCompare, sanitiseHeaderValue } from "@/lib/security";

describe("security helpers", () => {
  it("hashes IP addresses deterministically", () => {
    expect(hashIp("192.0.2.10")).toBe(hashIp("192.0.2.10"));
    expect(hashIp("192.0.2.10")).not.toBe(hashIp("192.0.2.11"));
  });

  it("accepts same-origin requests and rejects cross-origin ones", () => {
    const same = new Request("https://ogo.example/api/quotes", {
      headers: { origin: "https://ogo.example" },
    });
    const cross = new Request("https://ogo.example/api/quotes", {
      headers: { origin: "https://evil.example" },
    });
    expect(isSameOrigin(same)).toBe(true);
    expect(isSameOrigin(cross)).toBe(false);
  });

  it("compares secrets in constant time", () => {
    expect(safeCompare("abc123", "abc123")).toBe(true);
    expect(safeCompare("abc123", "abc124")).toBe(false);
  });

  it("strips newlines from header values", () => {
    expect(sanitiseHeaderValue("Mozilla/5.0\r\nInjected: yes")).toBe("Mozilla/5.0 Injected: yes");
  });
});
