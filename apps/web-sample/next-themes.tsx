// PATH: apps/web/src/components/layout/ThemeProvider.tsx & ThemeToggle.tsx
// Flow: Define CSS light/dark (:root & .dark) + @theme inline -> ThemeProvider gắn class .dark lên <html> -> Mọi thẻ con ăn theo className Tailwind

"use client";

import {
  ThemeProvider as NextThemesProvider,
  useTheme,
} from "next-themes";
import React, { useEffect, useState } from "react";

// [BP-1] ĐỊNH NGHĨA MÀU: Tách rõ .light và .dark (không dùng :root mập mờ)
//  - .light = khi <html> có class="light" | .dark = khi <html> có class="dark"
//  - @theme inline = cầu nối để Tailwind hiểu bg-primary = var(--primary)
//  - @custom-variant dark = cho phép viết class dark:... ở từng widget riêng
const themeCss = `
  @custom-variant dark (&:is(.dark *));

  /*
    [@theme inline] là từ khóa CỐ ĐỊNH của Tailwind v4
    Chỉ có 2 dạng hợp lệ:
      - @theme { ... }        -> sinh biến --color-background vào :root, class trỏ vào var(--color-background)
      - @theme inline { ... } -> KHÔNG sinh biến trung gian ở :root, nhét THẲNG var(--background) vào class!

    Tại sao đổi theme BẮT BUỘC dùng inline?
      - Nếu dùng @theme thường:
          :root { --color-background: var(--background); }  <- CSS chốt giá trị ngay tại :root
          .bg-background { background-color: var(--color-background); }
        -> Khi .dark / .sepia đổi --background ở dưới, --color-background trên :root không cập nhật lại.
      - Khi dùng @theme inline:
          .bg-background { background-color: var(--background); }  <- đọc TRỰC TIẾP var(--background)
        -> Hễ .light / .dark / .sepia đổi --background, MỌI thẻ dùng bg-background đổi màu ngay lập tức.

    Công thức sinh class tự động của Tailwind v4:
      Cứ có --color-<name>: var(--<name>); trong @theme inline thì <name> dùng được cho TẤT CẢ class màu:
        - bg-<name>          (background-color)     vd: bg-background, bg-my-btn
        - text-<name>        (color)                vd: text-foreground, text-my-btn
        - border-<name>      (border-color)         vd: border-border, border-my-btn
        - ring-<name>        (ring-color)           vd: ring-primary
        - outline-<name>     (outline-color)        vd: outline-input
        - divide-<name>      (border của divide-y)  vd: divide-border
        - shadow-<name>      (box-shadow color)     vd: shadow-primary
        - placeholder-<name> (placeholder color)    vd: placeholder-muted-foreground
        - fill-<name> / stroke-<name> (SVG)
        - from-<name> / via-<name> / to-<name> (gradient)
        - accent-<name> / caret-<name> (input)
        - Cộng thêm modifier độ mờ: bg-my-btn/10, border-border/80, text-primary/50...

      Các nhóm khác (cùng công thức --<NHÓM>-<name>):
        - --font-*    -> font-*     (font chữ)
        - --radius-*  -> rounded-*  (bo góc)
        - --text-*    -> text-*     (cỡ chữ)
        - --spacing-* -> p-*, m-*, gap-* (khoảng cách)
  */
  @theme inline {
    --color-background: var(--background); /* bg-background -> var(--background) */
    --color-foreground: var(--foreground); /* text-foreground -> var(--foreground) */
    --color-card: var(--card);
    --color-card-foreground: var(--card-foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-muted: var(--muted);
    --color-muted-foreground: var(--muted-foreground);
    --color-border: var(--border);
    --color-input: var(--input);
    --color-my-btn: var(--my-btn); /* tự đặt tên bất kỳ -> dùng được bg-my-btn, text-my-btn, border-my-btn */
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
    --input: #d4d4d8;
    --my-btn: #0ea5e9;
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
    --my-btn: #38bdf8;
  }

  /* Theme thứ 3: Sepia (vàng dịu mắt) — thêm theme mới KHÔNG cần sửa class của widget */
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
    --input: #c4b08c;
    --my-btn: #b45309;
  }
`;

// [BP-2] CÔNG TẮC TỔNG: Wrapper gọi next-themes (quản lý state + localStorage + gắn class lên <html>)
function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

// [BP-3] NÚT BẤM ĐỔI THEME: Gọi setTheme("dark" | "light" | "system")
//  - `mounted` để tránh lỗi SSR/Client lệch giao diện (hydration mismatch)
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
        onClick={() => setTheme(isDark ? "light" : "dark")} // <-- [BP-3a] Trigger: lưu localStorage + gắn/gỡ class="dark" trên <html>
        className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
      >
        {isDark ? "Chuyển sang Light" : "Chuyển sang Dark"}
      </button>

      {/* Theme thứ 3: Sepia */}
      <button
        type="button"
        onClick={() => setTheme("sepia")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        Sepia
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

// [BP-4] CẤU HÌNH PROVIDER: attribute="class" bảo next-themes gắn class .light / .dark / .sepia lên <html>
export function Demo() {
  return (
    <ThemeProvider
      attribute="class" // gắn class "light" | "dark" | "sepia" lên <html> -> kích hoạt block tương ứng ở [BP-1]
      themes={["light", "dark", "sepia"]} // khai báo danh sách theme hỗ trợ
      defaultTheme="light" // mặc định trỏ thẳng vào .light
      enableSystem
      disableTransitionOnChange
    >
      {/* Khung trang tổng — tự đổi nhờ .light / .dark */}
      <div className="space-y-6 bg-background p-6 text-foreground">
        <header className="flex items-center justify-between border-b border-border pb-4">
          <h1 className="text-lg font-bold">Demo Dark Mode toàn trang</h1>
          <ThemeToggle />
        </header>

        {/* [BP-5a] CÁCH 1 (KHUYÊN DÙNG): Dùng tên biến vai trò (bg-card, border-input, bg-primary...)
            -> KHÔNG cần viết `dark:`. Trình duyệt tự lấy giá trị từ .light hoặc .dark */}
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

        {/* [BP-5b] CÁCH 2 (RIÊNG TỪNG WIDGET): Dùng tiền tố `dark:` của Tailwind
            -> Nghĩa là: "chỉ áp style này khi thẻ cha <html> có class .dark" */}
        <section className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <h2 className="font-semibold">B. Dùng class dark: (khi cần màu riêng)</h2>
          <p className="text-sm">
            Light: nền vàng nhạt (bg-amber-50) → Dark: nền vàng đậm (dark:bg-amber-950).
          </p>
        </section>

        {/* [BP-5c] BẪY HAY GẶP: Màu cứng (bg-white, text-black) không trỏ qua biến và không có dark:
            -> Bật Dark mode vẫn giữ nguyên màu trắng */}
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

/*
TÓM TẮT 1 DÒNG:
next-themes KHÔNG tự tô màu widget nào cả. Nó chỉ làm đúng 1 việc:
  [BP-3a] Bấm nút -> gắn/gỡ class="dark" lên thẻ <html> ([BP-4]).

Việc từng widget (input, button, card...) tự đổi màu nhờ 2 cơ chế CSS:
  1. [BP-5a] CSS Variables ([BP-1]): widget dùng tên vai trò (--input, --primary...),
             khi <html> có .dark thì trình duyệt tự lấy giá trị mới trong block .dark.
  2. [BP-5b] Selector con (`dark:...`): viết `dark:bg-amber-950` cho widget cần style riêng,
             trình duyệt chỉ áp khi thẻ cha <html> có class .dark.
  *  [BP-5c] Widget viết màu cứng (bg-white) sẽ không bao giờ đổi.
*/

