import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/db";

const fallbackSecret = "ogo-local-development-secret-change-before-production";

if (!process.env.BETTER_AUTH_SECRET && process.env.NODE_ENV === "production") {
  console.warn(
    "[auth] BETTER_AUTH_SECRET is not set. Authentication is not safe for production.",
  );
}

export const auth = betterAuth({
  appName: "Ògó Haute Catering",
  secret: process.env.BETTER_AUTH_SECRET ?? fallbackSecret,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000",
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    "http://localhost:3000",
  ].filter((value): value is string => Boolean(value)),
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Administrators are created by the seed script. Public sign-up is closed.
    disableSignUp: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "admin",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 20,
  },
  plugins: [nextCookies()],
});

export type AdminSession = Awaited<ReturnType<typeof auth.api.getSession>>;

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function getAdminSession() {
  const session = await getSession();
  if (!session?.user) return null;
  if ((session.user as { role?: string }).role !== "admin") return null;
  return session;
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
