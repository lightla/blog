import { cva, type VariantProps } from "class-variance-authority";
import React from "react";
import { cn } from "cn";

// 1. Định nghĩa map variant -> class Tailwind
const inputVariants = cva(
  "w-full rounded-md border bg-transparent outline-none",
  {
    variants: {
      variant: {
        default: "border-zinc-300 focus:border-zinc-900",
        error: "border-red-500 text-red-600 focus:border-red-600",
      },
      size: {
        sm: "h-8 px-2 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-11 px-4 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

// 2. Omit "size" của thẻ <input> gốc (number) để thay bằng "sm" | "md" | "lg"
type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>;

function Input({ variant, size, className, ...props }: InputProps) {
  return (
    <input
      className={cn(inputVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Input, inputVariants };