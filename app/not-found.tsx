import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-20">
      <div className="max-w-xl text-center">
        <p className="eyebrow eyebrow-plain justify-center">404 · Not on the menu</p>
        <h1 className="display-1 mt-6">This plate has been cleared.</h1>
        <p className="body-lg mx-auto mt-6 max-w-lg text-muted">
          The page you are looking for has moved, or was never served. Start again from the menu or
          tell us what you were looking for.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back home
          </Link>
          <Link href="/menu" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
            Browse the menu
          </Link>
        </div>
      </div>
    </div>
  );
}
