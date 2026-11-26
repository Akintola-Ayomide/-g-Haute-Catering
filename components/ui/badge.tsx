import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

import type { Availability } from "@/lib/content/types";
import { availabilityLabels } from "@/lib/format";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 border px-2.5 py-1 text-[9px] font-semibold uppercase leading-none tracking-[0.14em]",
  {
    variants: {
      variant: {
        neutral: "border-forest/15 bg-transparent text-muted",
        available: "border-success/25 bg-success/8 text-success",
        limited: "border-warning/30 bg-warning/8 text-warning",
        unavailable: "border-danger/25 bg-danger/8 text-danger",
        seasonal: "border-bronze/35 bg-bronze/8 text-[#7a5a2c]",
        bronze: "border-bronze/35 bg-bronze/10 text-[#7a5a2c]",
        forest: "border-forest/20 bg-forest text-ivory",
        light: "border-ivory/30 bg-white/10 text-ivory",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

const availabilityVariant: Record<Availability, BadgeProps["variant"]> = {
  available: "available",
  limited: "limited",
  unavailable: "unavailable",
  seasonal: "seasonal",
};

export function AvailabilityBadge({
  availability,
  className,
}: {
  availability: Availability;
  className?: string;
}) {
  return (
    <Badge variant={availabilityVariant[availability]} className={className}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          availability === "available" && "bg-success",
          availability === "limited" && "bg-warning",
          availability === "unavailable" && "bg-danger",
          availability === "seasonal" && "bg-bronze",
        )}
        aria-hidden="true"
      />
      {availabilityLabels[availability]}
    </Badge>
  );
}
