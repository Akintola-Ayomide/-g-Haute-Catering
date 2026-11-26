"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Unhandled error", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-20">
      <div className="max-w-xl text-center">
        <p className="eyebrow eyebrow-plain justify-center">Something went wrong</p>
        <h1 className="display-2 mt-6">We dropped a course.</h1>
        <p className="body-lg mx-auto mt-5 max-w-lg text-muted">
          The page could not be prepared just now. Try again — if the problem continues, message us
          on WhatsApp and we will help.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex h-[3.25rem] items-center justify-center bg-forest px-8 text-[11px] font-semibold uppercase tracking-[0.15em] text-ivory hover:bg-forest-soft"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
