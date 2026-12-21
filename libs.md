```text
LIBS — THƯ VIỆN DÙNG TRONG DỰ ÁN & LÝ DO CHỌN

──────────────────────────────────────────────────────────

next-themes (apps/web, apps/web-sample)

1. Là gì?
   - Thư viện quản lý theme (light / dark / system) cho React & Next.js.
   - Tự bọc React Context, đọc/ghi localStorage, lắng nghe
     prefers-color-scheme và đồng bộ theme giữa các tab trình duyệt.

2. Giải quyết vấn đề gì?
   - FOUC (Flash of Unstyled / Wrong Content): nếu tự viết ThemeProvider
     bằng useState + useEffect, HTML từ server render trước -> client
     mount xong mới gắn class .dark -> màn hình bị chớp trắng/đen.
   - Hydration mismatch: server không biết theme của user -> icon hoặc
     class dễ lệch giữa SSR và lần render đầu trên client.
   - Boilerplate: khỏi tự quản lý localStorage, matchMedia, sự kiện
     storage giữa nhiều tab, hoặc script inline trong <head>.

3. Tại sao dùng trong dự án này?
   - Tương thích sẵn với Next.js App Router (SSG/SSR-friendly): tự
     inject script nhỏ chạy trước khi paint để gắn class `.dark` ngay
     từ đầu -> không bị flash.
   - Khớp thẳng với setup hiện có của apps/web:
     • apps/web/src/app/layout.tsx đã có `suppressHydrationWarning`
     • apps/web/src/app/globals.css đã có `@custom-variant dark (&:is(.dark *));`
   - Sample minh họa: apps/web-sample/next-themes.tsx

──────────────────────────────────────────────────────────

tailwindcss v4 (apps/web) — LƯU Ý KHÁC BIỆT v3 vs v4

- v3 (cũ, vd: mebs-builshiru-web):
  • Cấu hình bằng file JS: `tailwind.config.js`
  • Bật dark mode theo class: `darkMode: "class"`
  • Map màu/token qua `theme.extend.colors`
  • Giá trị màu light/dark thật vẫn để trong `:root` / `.dark` ở CSS.

- v4 (mới — dự án này đang dùng `^4.1.8`, latest npm: `4.3.5`):
  • BỎ `tailwind.config.js`, chuyển sang cấu hình CSS-first ngay
    trong `apps/web/src/app/globals.css`
  • Nạp Tailwind: `@import "tailwindcss";`
  • Bật dark mode theo class: `@custom-variant dark (&:is(.dark *));`
  • Map màu/token: `@theme inline { --color-background: var(--background); }`
  • Define màu light/dark: `:root { ... }` và `.dark { ... }`
```
