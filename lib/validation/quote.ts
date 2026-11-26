import { z } from "zod";

import { budgetRanges, eventTypes } from "@/lib/site";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateOnly(value: string): Date | null {
  if (!DATE_ONLY.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

function startOfTodayUtc() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

function threeYearsFromTodayUtc() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear() + 3, now.getUTCMonth(), now.getUTCDate());
}

const eventDateSchema = z
  .string()
  .trim()
  .min(1, "Please choose your event date.")
  .refine((value) => parseDateOnly(value) !== null, "Please enter a valid date.")
  .refine((value) => {
    const date = parseDateOnly(value);
    return date !== null && date.getTime() >= startOfTodayUtc();
  }, "Your event date cannot be in the past.")
  .refine((value) => {
    const date = parseDateOnly(value);
    return date !== null && date.getTime() <= threeYearsFromTodayUtc();
  }, "Please choose a date within the next three years.");

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a phone number we can reach you on.")
  .max(25, "Please enter a valid phone number.")
  .regex(/^\+?[0-9][0-9\s().-]*$/, "Please use digits, spaces, brackets or a leading + only.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Please enter a valid phone number with 7–15 digits.");

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value ? value : undefined));

export const quoteFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Please keep your name under 120 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address.")
    .max(200, "Please keep your email under 200 characters."),
  phone: phoneSchema,
  eventType: z.enum(eventTypes, { message: "Please choose the type of occasion." }),
  eventDate: eventDateSchema,
  eventLocation: z
    .string()
    .trim()
    .min(3, "Please tell us where the event will take place.")
    .max(200, "Please keep the location under 200 characters."),
  guestCount: z.coerce
    .number({ message: "Please enter your expected guest count." })
    .int("Guest count must be a whole number.")
    .min(10, "We cater for a minimum of 10 guests.")
    .max(5000, "For events above 5,000 guests, please contact us directly."),
  packageSlug: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => (value ? value : undefined)),
  menuItemIds: z
    .array(z.string().trim().min(1).max(120))
    .max(30, "Please select no more than 30 dishes.")
    .optional()
    .default([]),
  foodPreferences: optionalText(2000, "Please keep food preferences under 2,000 characters."),
  dietaryRequirements: optionalText(
    2000,
    "Please keep dietary requirements under 2,000 characters.",
  ),
  budgetRange: z
    .string()
    .trim()
    .max(100)
    .optional()
    .refine(
      (value) => !value || budgetRanges.includes(value as (typeof budgetRanges)[number]),
      "Please choose a budget range from the list.",
    )
    .transform((value) => (value ? value : undefined)),
  additionalInstructions: optionalText(
    3000,
    "Please keep additional instructions under 3,000 characters.",
  ),
  consent: z.boolean().refine(Boolean, "Please confirm that we may contact you about this enquiry."),
  website: z.string().max(200).optional().default(""),
  submissionKey: z.uuid("Please refresh the page and try again."),
  startedAt: z.coerce.number().int().positive(),
});

export type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export const quoteRequestSchema = quoteFormSchema;

export type QuoteFieldErrors = Partial<Record<keyof QuoteFormValues, string[]>>;
