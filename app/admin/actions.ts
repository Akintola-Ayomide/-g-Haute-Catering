"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { quoteStatusLabels, quoteStatuses } from "@/lib/site";

export type AdminActionState = { ok: boolean; message: string } | null;

const idSchema = z.string().min(1).max(64);
const statusSchema = z.enum(quoteStatuses);
const noteSchema = z
  .string()
  .trim()
  .min(2, "Please write a slightly longer note.")
  .max(4000, "Please keep notes under 4,000 characters.");

function revalidateEnquiry(id?: string) {
  revalidatePath("/admin");
  if (id) revalidatePath(`/admin/enquiries/${id}`);
}

export async function updateQuoteStatus(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await requireAdmin();

  const id = idSchema.safeParse(formData.get("id"));
  const status = statusSchema.safeParse(formData.get("status"));

  if (!id.success || !status.success) {
    return { ok: false, message: "That status update was not valid." };
  }

  const existing = await prisma.quoteRequest.findUnique({
    where: { id: id.data },
    select: { id: true, status: true },
  });

  if (!existing) {
    return { ok: false, message: "This enquiry could not be found." };
  }

  if (existing.status === status.data) {
    return { ok: true, message: `Status is already “${quoteStatusLabels[status.data]}”.` };
  }

  try {
    await prisma.$transaction([
      prisma.quoteRequest.update({
        where: { id: id.data },
        data: { status: status.data },
      }),
      prisma.quoteNote.create({
        data: {
          quoteRequestId: id.data,
          authorId: session.user.id,
          body: `Status changed from ${quoteStatusLabels[existing.status]} to ${quoteStatusLabels[status.data]}.`,
        },
      }),
    ]);
  } catch (error) {
    console.error("[admin] Could not update status", error);
    return { ok: false, message: "We could not update the status. Please try again." };
  }

  revalidateEnquiry(id.data);
  return { ok: true, message: `Status updated to “${quoteStatusLabels[status.data]}”.` };
}

export async function addQuoteNote(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const session = await requireAdmin();

  const id = idSchema.safeParse(formData.get("id"));
  const body = noteSchema.safeParse(formData.get("body"));

  if (!id.success) {
    return { ok: false, message: "This enquiry could not be found." };
  }

  if (!body.success) {
    return { ok: false, message: body.error.issues[0]?.message ?? "Please check the note." };
  }

  try {
    await prisma.quoteNote.create({
      data: {
        quoteRequestId: id.data,
        authorId: session.user.id,
        body: body.data,
      },
    });
  } catch (error) {
    console.error("[admin] Could not add note", error);
    return { ok: false, message: "We could not save that note. Please try again." };
  }

  revalidateEnquiry(id.data);
  return { ok: true, message: "Note added." };
}

export async function signOutAdmin() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}
