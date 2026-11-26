import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-semibold uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-forest text-ivory hover:bg-forest-soft",
        bronze: "bg-bronze text-white hover:bg-[#96713f]",
        outline: "border border-forest/25 bg-transparent text-forest hover:bg-forest hover:text-ivory",
        outlineLight:
          "border border-ivory/35 bg-transparent text-ivory hover:bg-ivory hover:text-forest",
        ghost: "text-forest hover:bg-forest/5",
        whatsapp: "bg-[#1f7a4d] text-white hover:bg-[#18663f]",
        danger: "bg-danger text-white hover:bg-[#8a2f22]",
        link: "h-auto p-0 text-forest underline decoration-bronze/60 underline-offset-4 hover:text-bronze",
      },
      size: {
        sm: "h-9 px-4 text-[10px] tracking-[0.13em]",
        md: "h-11 px-6 text-[10px] tracking-[0.15em]",
        lg: "h-[3.25rem] px-8 text-[11px] tracking-[0.15em]",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
