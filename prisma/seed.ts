/**
 * Local/demo database seed.
 *
 * Creates:
 *  - the initial administrator (Better Auth credential account)
 *  - a small set of clearly-labelled sample enquiries for dashboard development
 *
 * Safe to re-run: the admin is upserted and demo enquiries are matched by a
 * stable reference. Sample records must be removed before accepting real
 * customer data in production.
 */
import { loadEnvConfig } from "@next/env";
import { PrismaClient, type QuoteStatus } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

function required(name: string, fallback?: string) {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

type DemoEnquiry = {
  reference: string;
  customerName: string;
  email: string;
  phone: string;
  eventType: string;
  eventDate: Date;
  eventLocation: string;
  guestCount: number;
  packageSlug?: string;
  budgetRange?: string;
  foodPreferences?: string;
  dietaryRequirements?: string;
  additionalInstructions?: string;
  status: QuoteStatus;
  daysAgo: number;
  menuItemIds: string[];
  notes: string[];
};

const demoEnquiries: DemoEnquiry[] = [
  {
    reference: "DEMO-0001",
    customerName: "Adaeze Okafor",
    email: "adaeze.demo@example.com",
    phone: "+234 803 000 0001",
    eventType: "Wedding or traditional ceremony",
    eventDate: new Date("2027-01-16T00:00:00.000Z"),
    eventLocation: "Eko Hotel & Suites, Victoria Island, Lagos",
    guestCount: 280,
    packageSlug: "the-signature-banquet",
    budgetRange: "₦5,000,000 – ₦10,000,000",
    foodPreferences: "A proper party jollof and plenty of small chops. The family loves peppered goat.",
    dietaryRequirements: "Two guests are pescatarian. One severe shellfish allergy — must be handled carefully.",
    additionalInstructions: "Traditional ceremony in the afternoon, white wedding reception in the evening. Planner is handling florals and décor.",
    status: "NEW",
    daysAgo: 0,
    menuItemIds: ["menu-smoky-jollof", "menu-asun", "menu-small-chops", "menu-tiger-prawns"],
    notes: [],
  },
  {
    reference: "DEMO-0002",
    customerName: "Tunde Balogun",
    email: "tunde.demo@example.com",
    phone: "+234 805 000 0002",
    eventType: "Corporate event",
    eventDate: new Date("2026-12-04T00:00:00.000Z"),
    eventLocation: "Landmark Centre, Lagos",
    guestCount: 160,
    packageSlug: "the-corporate-table",
    budgetRange: "₦2,500,000 – ₦5,000,000",
    foodPreferences: "Working lunch, neat plated service, minimal fuss.",
    dietaryRequirements: "Vegetarian and gluten-free options for about 12 guests.",
    additionalInstructions: "Client launch. Need service finished by 15:00 for the keynote.",
    status: "REVIEWING",
    daysAgo: 2,
    menuItemIds: ["menu-coconut-rice", "menu-peppered-chicken", "menu-chapman"],
    notes: ["Venue loading access is through the rear gate. Asked for a service timing plan."],
  },
  {
    reference: "DEMO-0003",
    customerName: "Ngozi Eze",
    email: "ngozi.demo@example.com",
    phone: "+234 806 000 0003",
    eventType: "Birthday or private celebration",
    eventDate: new Date("2026-12-19T00:00:00.000Z"),
    eventLocation: "Private residence, Ikoyi, Lagos",
    guestCount: 45,
    packageSlug: "the-owambe-table",
    budgetRange: "₦1,000,000 – ₦2,500,000",
    foodPreferences: "Egusi and pounded yam are a must. A small dessert table would be lovely.",
    additionalInstructions: "Surprise party — please do not call the guest of honour.",
    status: "QUOTATION_SENT",
    daysAgo: 5,
    menuItemIds: ["menu-egusi", "menu-smoky-jollof", "menu-zobo-sorbet"],
    notes: [
      "Quotation sent with two dessert options. Awaiting confirmation.",
      "Confirmed delivery access from 14:00.",
    ],
  },
  {
    reference: "DEMO-0004",
    customerName: "Chidi Nwosu",
    email: "chidi.demo@example.com",
    phone: "+234 807 000 0004",
    eventType: "Private dining",
    eventDate: new Date("2026-11-12T00:00:00.000Z"),
    eventLocation: "Private dining room, Victoria Island",
    guestCount: 12,
    packageSlug: "the-private-dining-room",
    budgetRange: "₦500,000 – ₦1,000,000",
    foodPreferences: "A tasting menu that tells a Nigerian story. No shellfish.",
    status: "COMPLETED",
    daysAgo: 21,
    menuItemIds: ["menu-chefs-selection", "menu-zobo-sorbet"],
    notes: ["Service completed. Client asked to be contacted for an anniversary dinner next year."],
  },
  {
    reference: "DEMO-0005",
    customerName: "Folake Adeyemi",
    email: "folake.demo@example.com",
    phone: "+234 808 000 0005",
    eventType: "Bulk order or party trays",
    eventDate: new Date("2026-12-08T00:00:00.000Z"),
    eventLocation: "Office lunch, Lekki Phase 1",
    guestCount: 60,
    packageSlug: "the-party-tray-collection",
    foodPreferences: "Jollof, fried rice, peppered chicken and small chops.",
    status: "ACCEPTED",
    daysAgo: 9,
    menuItemIds: ["menu-smoky-jollof", "menu-coconut-rice", "menu-small-chops"],
    notes: ["Deposit confirmed. Delivery window agreed for 11:30."],
  },
];

async function seedAdmin() {
  const email = required("ADMIN_SEED_EMAIL", "admin@ogocatering.example").toLowerCase();
  const password = required("ADMIN_SEED_PASSWORD", "local-demo-password-2026");

  if (password.length < 10) {
    throw new Error("ADMIN_SEED_PASSWORD must be at least 10 characters.");
  }

  const hashedPassword = await hashPassword(password);
  const existing = await prisma.user.findUnique({ where: { email }, include: { accounts: true } });

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name: "Ògó Administrator", role: "admin" },
    });

    const credential = existing.accounts.find((account) => account.providerId === "credential");
    if (credential) {
      await prisma.account.update({
        where: { id: credential.id },
        data: { password: hashedPassword },
      });
    } else {
      await prisma.account.create({
        data: {
          id: randomUUID(),
          userId: existing.id,
          providerId: "credential",
          accountId: existing.id,
          password: hashedPassword,
        },
      });
    }

    return { id: existing.id, email, created: false };
  }

  const id = randomUUID();
  await prisma.user.create({
    data: {
      id,
      name: "Ògó Administrator",
      email,
      emailVerified: true,
      role: "admin",
      accounts: {
        create: {
          id: randomUUID(),
          providerId: "credential",
          accountId: id,
          password: hashedPassword,
        },
      },
    },
  });

  return { id, email, created: true };
}

async function seedDemoEnquiries(adminId: string) {
  const packages = await prisma.quoteRequest.findMany({
    where: { reference: { startsWith: "DEMO-" } },
    select: { reference: true, id: true },
  });
  const existing = new Set(packages.map((entry) => entry.reference));
  let created = 0;

  for (const demo of demoEnquiries) {
    if (existing.has(demo.reference)) continue;

    const createdAt = new Date(Date.now() - demo.daysAgo * 24 * 60 * 60 * 1000);

    await prisma.quoteRequest.create({
      data: {
        reference: demo.reference,
        customerName: demo.customerName,
        email: demo.email,
        phone: demo.phone,
        eventType: demo.eventType,
        eventDate: demo.eventDate,
        eventLocation: demo.eventLocation,
        guestCount: demo.guestCount,
        packageSlug: demo.packageSlug ?? null,
        packageName: demo.packageSlug?.replaceAll("-", " ") ?? null,
        packagePricingModel: null,
        packagePriceSnapshot: null,
        foodPreferences: demo.foodPreferences ?? null,
        dietaryRequirements: demo.dietaryRequirements ?? null,
        budgetRange: demo.budgetRange ?? null,
        additionalInstructions: demo.additionalInstructions ?? null,
        status: demo.status,
        source: "demo_seed",
        createdAt,
        updatedAt: createdAt,
        items: {
          create: demo.menuItemIds.map((id) => ({
            menuItemId: id,
            menuItemSlug: id,
            nameSnapshot: id.replace(/^menu-/, "").replaceAll("-", " "),
            categorySnapshot: null,
            pricingTypeSnapshot: "on_request",
            unitPriceSnapshot: null,
            availabilitySnapshot: "available",
            quantity: 1,
            createdAt,
          })),
        },
        notes: {
          create: demo.notes.map((body, index) => ({
            body,
            author: { connect: { id: adminId } },
            createdAt: new Date(createdAt.getTime() + index * 60_000),
          })),
        },
      },
    });

    created += 1;
  }

  return created;
}

async function main() {
  const admin = await seedAdmin();
  const demoCount = await seedDemoEnquiries(admin.id);

  console.log(`Admin: ${admin.email} (${admin.created ? "created" : "updated"})`);
  console.log(`Demo enquiries created: ${demoCount}`);
  console.log("Demo enquiries are labelled DEMO-0001..0005 and use @example.com addresses.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
