import { randomBytes } from "node:crypto";

/**
 * Human-readable, unique enquiry reference, e.g. OGO-20261126-9F3A2C.
 * The database also enforces uniqueness; callers retry on collision.
 */
export function generateEnquiryReference(now = new Date()) {
  const date = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
  ].join("");

  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `OGO-${date}-${suffix}`;
}
