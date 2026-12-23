# Bài 07: Dark Mode & Đa Theme với `next-themes` + Tailwind v4

- **Mục tiêu:** Thiết lập đa theme (`light`, `dark`, `sepia`) bằng CSS variables + `@theme inline` của Tailwind v4, bọc `ThemeProvider` và tạo nút `ThemeToggle` không bị hydration mismatch.
- **Nguồn gốc:** `apps/web-sample/next-themes.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/app/globals.css` (cập nhật)
- `apps/web-sample-mini/src/components/layout/ThemeProvider.tsx`
- `apps/web-sample-mini/src/components/layout/ThemeToggle.tsx`
- `apps/web-sample-mini/src/app/layout.tsx` (cập nhật)
- `apps/web-sample-mini/src/app/lesson-07/page.tsx`

## Code thực hành

### 1. Cập nhật `apps/web-sample-mini/src/app/globals.css`

```css
@import "tailwindcss";
@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
}

:root,
.light {
  --background: #ffffff;
  --foreground: #18181b;
  --card: #f4f4f5;
  --card-foreground: #18181b;
  --primary: #18181b;
  --primary-foreground: #fafafa;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --border: #e4e4e7;
}

.dark {
  --background: #09090b;
  --foreground: #fafafa;
  --card: #18181b;
  --card-foreground: #fafafa;
  --primary: #fafafa;
  --primary-foreground: #18181b;
  --muted: #27272a;
  --muted-foreground: #a1a1aa;
  --border: #27272a;
}

.sepia {
  --background: #f4ecd8;
  --foreground: #5b4636;
  --card: #e9dec4;
  --card-foreground: #5b4636;
  --primary: #5b4636;
  --primary-foreground: #f4ecd8;
  --muted: #e2d4b5;
  --muted-foreground: #7c6652;
  --border: #d3c2a1;
}
```

### 2. Tạo `apps/web-sample-mini/src/components/layout/ThemeProvider.tsx`

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type React from "react";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

### 3. Tạo `apps/web-sample-mini/src/components/layout/ThemeToggle.tsx`

```tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button type="button" disabled className="rounded border px-3 py-1 text-sm">
        ...
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
      >
        {isDark ? "Light" : "Dark"}
      </button>
      <button
        type="button"
        onClick={() => setTheme("sepia")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        Sepia
      </button>
      <button
        type="button"
        onClick={() => setTheme("system")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        System ({theme})
      </button>
    </div>
  );
}
```

### 4. Cập nhật `apps/web-sample-mini/src/app/layout.tsx`

```tsx
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          themes={["light", "dark", "sepia"]}
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### 5. Tạo `apps/web-sample-mini/src/app/lesson-07/page.tsx`

```tsx
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function Lesson07Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <header className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-xl font-bold">Demo Đa Theme</h1>
        <ThemeToggle />
      </header>
      <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
        <p className="text-sm text-muted-foreground">
          Card này tự đổi màu nhờ CSS variables & Tailwind v4 @theme inline.
        </p>
      </section>
    </main>
  );
}
```

## Giải thích ngắn

- `next-themes` chỉ làm 1 việc: gắn/gỡ class `light` / `dark` / `sepia` lên thẻ `<html>` và lưu vào `localStorage`.
- Dùng `@theme inline` để Tailwind nhét thẳng `var(--background)` vào class, giúp đổi theme tức thì.
- Biến `mounted` ngăn lỗi hydration mismatch giữa HTML render trên Server và trạng thái theme trên trình duyệt.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-07`.
2. Bấm chuyển qua lại giữa `Light`, `Dark`, `Sepia` và `System`.
