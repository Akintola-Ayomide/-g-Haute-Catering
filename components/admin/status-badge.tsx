import type { QuoteStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { quoteStatusLabels } from "@/lib/site";
import { cn } from "@/lib/utils";

const statusStyles: Record<QuoteStatus, string> = {
  NEW: "border-bronze/40 bg-bronze/10 text-[#7a5a2c]",
  REVIEWING: "border-warning/30 bg-warning/10 text-warning",
  QUOTATION_SENT: "border-forest/25 bg-forest/8 text-forest",
  ACCEPTED: "border-success/30 bg-success/10 text-success",
  COMPLETED: "border-success/30 bg-success/10 text-success",
  DECLINED: "border-danger/25 bg-danger/8 text-danger",
  CANCELLED: "border-line bg-ivory-deep/60 text-muted",
};

const statusLabels: Record<QuoteStatus, string> = quoteStatusLabels;

export function QuoteStatusBadge({
  status,
  className,
}: {
  status: QuoteStatus;
  className?: string;
}) {
  return (
    <Badge className={cn("border", statusStyles[status], className)}>{statusLabels[status]}</Badge>
  );
}

export function statusLabel(status: QuoteStatus) {
  return statusLabels[status];
}
