import { UtensilsCrossed } from "lucide-react";
import Image from "next/image";

import type { ContentImage } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function Media({
  image,
  sizes,
  priority = false,
  className,
  imageClassName,
}: {
  image?: ContentImage;
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-forest/5", className)}>
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#efe6d6,#e3d7c2)]">
          <UtensilsCrossed className="h-8 w-8 text-forest/20" aria-hidden="true" />
          <span className="sr-only">Image coming soon</span>
        </div>
      )}
    </div>
  );
}
