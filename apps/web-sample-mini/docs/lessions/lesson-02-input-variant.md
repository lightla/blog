# Bài 02: UI Component Variants với `cva` & `cn`

- **Mục tiêu:** Biết cách định nghĩa biến thể style (`variant`, `size`) bằng `class-variance-authority` (`cva`), nối class bằng `cn`, và tái sử dụng style sang thẻ HTML khác.
- **Nguồn gốc:** `apps/web-sample/input-variant.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/components/ui/input.tsx`
- `apps/web-sample-mini/src/app/lesson-02/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/components/ui/input.tsx`

```tsx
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
```

### 2. Tạo `apps/web-sample-mini/src/app/lesson-02/page.tsx`

```tsx
import { Input, inputVariants } from "@/components/ui/input";

export default function Lesson02Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-xl font-bold">Demo Input Variants</h1>

      <Input placeholder="Default md" />
      <Input variant="error" size="sm" placeholder="Error sm" />

      {/* Mượn style từ inputVariants sang thẻ textarea */}
      <textarea
        className={inputVariants({ variant: "default", size: "lg" })}
        placeholder="Mượn style bằng inputVariants()"
      />
    </main>
  );
}
```

## Giải thích ngắn

- `cva` tách riêng class nền (chung) và class theo từng `variant` / `size`, kèm giá trị mặc định.
- `variant` và `size` được tách ra trước khi spread `{...props}`, nên không bị truyền bậy xuống DOM HTML.
- Dùng `Omit<React.ComponentProps<"input">, "size">` vì thẻ `<input>` gốc có prop `size?: number`.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-02`.
2. Quan sát 2 ô `<input>` (mặc định và báo lỗi màu đỏ nhỏ) và 1 `<textarea>` dùng chung style.
