// PATH: apps/web/src/components/layout/ThemeProvider.tsx & ThemeToggle.tsx
// Flow: Define CSS light/dark (:root & .dark) + @theme inline -> ThemeProvider gắn class .dark lên <html> -> Mọi thẻ con ăn theo className Tailwind

"use client";

import {
  ThemeProvider as NextThemesProvider,
  useTheme,
} from "next-themes";
import React, { useEffect, useState } from "react";

// 1. Định nghĩa màu Light / Dark (CSS Variables) + map sang Tailwind v4 (@theme inline)
//    - Light: mặc định trong :root (khi <html> KHÔNG có class .dark)
//    - Dark:  ghi đè trong .dark (khi <html> CÓ class .dark)
//    - Khi áp vào dự án thật: đặt block này trong globals.css (Tailwind v4 bỏ tailwind.config.js)
const themeCss = `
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
    --color-input: var(--input);
  }

  :root {
    --background: #ffffff;
    --foreground: #18181b;
    --card: #f4f4f5;
    --card-foreground: #18181b;
    --primary: #18181b;
    --primary-foreground: #fafafa;
    --muted: #f4f4f5;
    --muted-foreground: #71717a;
    --border: #e4e4e7;
    --input: #d4d4d8;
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
    --input: #3f3f46;
  }
`;

// 2. Wrapper ThemeProvider (truyền props xuống next-themes)
//    Cần "use client" vì NextThemesProvider dùng Context, localStorage, window
function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

// 3. Nút đổi theme dùng useTheme() + trick `mounted`
//    Server không biết theme user -> đợi mount xong mới đọc resolvedTheme để tránh hydration mismatch
function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button type="button" disabled aria-label="Đang tải giao diện">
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
        className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
      >
        {isDark ? "Chuyển sang Light" : "Chuyển sang Dark"}
      </button>

      {/* Chọn thẳng chế độ theo hệ điều hành */}
      <button
        type="button"
        onClick={() => setTheme("system")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        System (hiện tại: {theme})
      </button>
    </div>
  );
}

// 4. Demo mở rộng: viết 100% bằng className Tailwind (không dùng inline style)
//    Lưu ý ở dự án thật: thẻ <html> trong RootLayout cần <html suppressHydrationWarning>
export function Demo() {
  return (
    <ThemeProvider
      attribute="class" // gắn class "dark" lên <html> -> kích hoạt block .dark ở bước 1
      defaultTheme="system" // lần đầu theo hệ điều hành
      enableSystem // cho phép chế độ system
      disableTransitionOnChange // tránh giật CSS transition khi đổi theme
    >
      {/* Khung trang tổng — tự đổi nhờ :root / .dark */}
      <div className="space-y-6 bg-background p-6 text-foreground">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <h1 className="text-lg font-bold">Demo Dark Mode toàn trang</h1>
          <ThemeToggle />
        </header>

        {/* TRƯỜNG HỢP A: Dùng semantic token Tailwind (KHUYÊN DÙNG — tự đổi, KHÔNG cần viết dark:) */}
        <section className="space-y-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
          <h2 className="font-semibold">A. Dùng token Tailwind (tự đổi)</h2>
          <p className="text-sm text-muted-foreground">
            Text phụ tự đổi màu sáng/tối theo class text-muted-foreground.
          </p>

          {/* Input tự đổi nền, chữ và viền */}
          <input
            type="text"
            placeholder="Nhập email..."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none"
          />

          {/* Button chính đảo màu nền/chữ (Light: nền đen chữ trắng | Dark: nền trắng chữ đen) */}
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Nút chính (bg-primary / text-primary-foreground)
          </button>

          {/* Badge / Tag phụ */}
          <div>
            <span className="inline-block rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
              #nextjs (bg-muted text-muted-foreground)
            </span>
          </div>
        </section>

        {/* TRƯỜNG HỢP B: Override riêng 1 chỗ bằng prefix `dark:` của Tailwind */}
        {/* Hoạt động nhờ dòng `@custom-variant dark (&:is(.dark *));` ở bước 1 */}
        <section className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <h2 className="font-semibold">B. Dùng class dark: (khi cần màu riêng)</h2>
          <p className="text-sm">
            Light: nền vàng nhạt (bg-amber-50) → Dark: nền vàng đậm (dark:bg-amber-950).
          </p>
        </section>

        {/* TRƯỜNG HỢP C: Bẫy hay gặp — ghi màu cứng KHÔNG có dark: */}
        {/* Khi bật Dark mode, khối này VẪN TRẮNG CHÓI vì không dùng token và cũng không có dark: */}
        <section className="rounded-lg border border-[#b0b0b0] bg-white p-4 text-black">
          <h2 className="font-semibold">C. Màu cứng KHÔNG tự đổi (cần tránh)</h2>
          <p className="text-sm">
            Dùng bg-white / text-black / border-[#b0b0b0] nên dù &lt;html class=&quot;dark&quot;&gt; bật vẫn giữ nguyên trắng.
          </p>
        </section>
      </div>
    </ThemeProvider>
  );
}

export { ThemeProvider, ThemeToggle, themeCss };
