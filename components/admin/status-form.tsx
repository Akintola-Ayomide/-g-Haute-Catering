"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import type { QuoteStatus } from "@prisma/client";

import { updateQuoteStatus, type AdminActionState } from "@/app/admin/actions";
import { Select } from "@/components/ui/form-controls";
import { quoteStatusLabels, quoteStatuses } from "@/lib/site";

export function StatusForm({ id, status }: { id: string; status: QuoteStatus }) {
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    updateQuoteStatus,
    null,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="status" className="sr-only">
        Enquiry status
      </label>
      <Select id="status" name="status" defaultValue={status} disabled={pending}>
        {quoteStatuses.map((entry) => (
          <option key={entry} value={entry}>
            {quoteStatusLabels[entry]}
          </option>
        ))}
      </Select>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 bg-forest px-6 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-forest-soft disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        Update status
      </button>

      {state ? (
        <p
          role="status"
          className={
            state.ok
              ? "border border-success/25 bg-success/5 px-3 py-2 text-xs leading-5 text-success"
              : "border border-danger/25 bg-danger/5 px-3 py-2 text-xs leading-5 text-danger"
          }
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
