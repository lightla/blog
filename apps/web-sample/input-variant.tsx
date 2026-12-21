// PATH: apps/web/src/components/ui/input.tsx
// Flow: cva định nghĩa map variant -> class Tailwind -> dùng trong Input hoặc mượn sang thẻ khác

import { cva, type VariantProps } from "class-variance-authority";
import React from "react";
import {cn} from "cn";

// 1. Định nghĩa variants (map tên -> class)
//    PATH: apps/web/src/components/ui/input.tsx
const inputVariants = cva(
  "w-full rounded-md border bg-transparent outline-none", // class chung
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

// 2. Tạo component nhận prop variant + size (type tự suy ra từ VariantProps)
//    PATH: apps/web/src/components/ui/input.tsx (chung file với inputVariants ở trên)
//    Dùng Omit<..., "size"> vì thẻ <input> HTML gốc có sẵn prop `size?: number`
type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>;

function Input({ variant, size, className, ...props }: InputProps) {
  return (
    // variant, size: bị tách ra trên dòng trên -> KHÔNG xuống HTML
    <input
      className={inputVariants({ variant, size, className })} // nối thành 1 chuỗi class Tailwind duy nhất
      {...props}    // các thuộc tính HTML thật (placeholder, type, disabled...)
    />
  );
}

// 3. Cách dùng
//    PATH: apps/web/src/features/<tên>/components/*.tsx (hoặc apps/web/src/app/**/page.tsx)
export function Demo() {

  const isError = true

  return (
    <div className="space-y-3">
      <Input placeholder="Default md" />
      {/* variant, size: chỉ là key để cva chọn class Tailwind (không phải thuộc tính HTML)
          placeholder: thuộc tính HTML thật, đi qua {...props} xuống thẻ <input> */}
      <Input variant="error" size="sm" placeholder="Error sm" color={cn(isError ? "red" : "green")} />

      {/* Mượn style của inputVariants gắn sang thẻ khác (không cần tạo <TextareaVariant>) */}
      <textarea
        className={inputVariants({ variant: "default", size: "lg" })}
        placeholder="Mượn style bằng inputVariants()"
      />
    </div>
  );
}

export { Input, inputVariants };
