import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function hashIp(ip: string) {
  const salt =
    process.env.RATE_LIMIT_SALT ??
    process.env.BETTER_AUTH_SECRET ??
    "ogo-development-only-salt";
  return createHmac("sha256", salt).update(ip).digest("hex");
}

export function getClientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") ?? headers.get("cf-connecting-ip") ?? "unknown";
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const requestUrl = new URL(request.url);
    const originUrl = new URL(origin);
    return originUrl.host === requestUrl.host;
  } catch {
    return false;
  }
}

export function safeCompare(provided: string, expected: string) {
  const providedHash = createHash("sha256").update(provided).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(providedHash, expectedHash);
}

export function sanitiseHeaderValue(value: string | null, maxLength = 500) {
  if (!value) return undefined;
  return value.replace(/[\r\n]+/g, " ").slice(0, maxLength);
}
