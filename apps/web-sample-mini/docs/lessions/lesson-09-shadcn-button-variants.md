# Bài 09: Xây Dựng `Button` Variants Chuẩn `shadcn/ui`

## Mục tiêu

- Hiểu pattern chuẩn của `shadcn/ui` khi kết hợp `cn` (`clsx` + `tailwind-merge`), `class-variance-authority` (`cva`) và Tailwind CSS.
- Tự tạo `src/lib/utils.ts` và `src/components/ui/button.tsx` có thể tái sử dụng ở mọi trang.

> **Điểm mấu chốt:** Dù biến thể (variant) có phức tạp đến đâu (màu sắc, kích thước, trạng thái disabled, focus ring...), bản chất cuối cùng vẫn chỉ là **chuỗi class Tailwind được ghép lại có điều kiện** và loại bỏ xung đột bằng `tailwind-merge`.

---

## Bước 1: Cài đặt thư viện cần thiết (nếu chưa có)

```bash
pnpm --filter @repo/web-sample-mini add clsx tailwind-merge class-variance-authority
```

---

## Bước 2: Tạo helper `cn` tại `apps/web-sample-mini/src/lib/utils.ts`

```ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- `clsx`: ghép class có điều kiện (string, object, array, bỏ qua `false`/`null`/`undefined`).
- `twMerge`: giải quyết xung đột Tailwind (ví dụ `px-4` và `px-2` → giữ lại `px-2` sau cùng).

---

## Bước 3: Tạo component `apps/web-sample-mini/src/components/ui/button.tsx`

```tsx
import { type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-zinc-900 text-white hover:bg-zinc-800",
        outline: "border border-zinc-300 bg-transparent hover:bg-zinc-100",
        ghost: "hover:bg-zinc-100",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-4",
        lg: "h-10 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
```

---

## Bước 4: Dùng thử tại `apps/web-sample-mini/src/app/button-demo/page.tsx`

```tsx
import { Button } from "@/components/ui/button";

export default function ButtonDemoPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-8">
      <h1 className="text-xl font-bold">Button Variants (shadcn/ui pattern)</h1>

      <div className="flex flex-wrap gap-3">
        <Button>Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button disabled>Disabled</Button>
      </div>

      <div>
        <Button className="w-full bg-blue-600 hover:bg-blue-700">
          Override bằng className
        </Button>
      </div>
    </main>
  );
}
```

---

## Bước 5: Kiểm tra

Mở `http://localhost:3001/button-demo` và kiểm tra:
- Mỗi variant hiển thị đúng style Tailwind.
- Nút cuối cùng (`bg-blue-600`) ghi đè `bg-zinc-900` sạch sẽ nhờ `twMerge`.
