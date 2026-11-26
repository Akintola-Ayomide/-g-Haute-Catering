import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { safeCompare } from "@/lib/security";

type SanityWebhookBody = {
  _type?: string;
  documentId?: string;
  transitions?: { document?: { _type?: string } }[];
  ids?: string[];
};

const typeTags: Record<string, string[]> = {
  siteSettings: ["site-settings"],
  menuCategory: ["menu"],
  menuItem: ["menu"],
  cateringService: ["services"],
  cateringPackage: ["packages"],
  galleryImage: ["gallery"],
};

const allTags = ["site-settings", "menu", "services", "packages", "gallery"];

export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  const provided =
    request.headers.get("x-revalidate-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";

  if (!secret || !provided || !safeCompare(provided, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: SanityWebhookBody;
  try {
    body = (await request.json()) as SanityWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const types = new Set<string>();
  if (body._type) types.add(body._type);
  for (const transition of body.transitions ?? []) {
    if (transition.document?._type) types.add(transition.document._type);
  }

  const tags =
    types.size === 0
      ? allTags
      : Array.from(new Set(Array.from(types).flatMap((type) => typeTags[type] ?? allTags)));

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json({ revalidated: true, tags, at: new Date().toISOString() });
}
