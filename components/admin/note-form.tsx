"use client";

import { Loader2, Plus } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";

import { addQuoteNote, type AdminActionState } from "@/app/admin/actions";
import { Textarea } from "@/components/ui/form-controls";

export function NoteForm({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState<AdminActionState, FormData>(
    addQuoteNote,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="body" className="sr-only">
        Internal note
      </label>
      <Textarea
        id="body"
        name="body"
        rows={4}
        maxLength={4000}
        placeholder="Add an internal note: call outcome, dietary detail, venue constraint, next step…"
        disabled={pending}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-[10px] leading-5 text-muted">
          Notes are internal and never shown to the customer.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 shrink-0 items-center gap-2 border border-forest/25 px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-ivory disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Add note
        </button>
      </div>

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
