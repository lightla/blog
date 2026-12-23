# Bài 08: Hiệu Ứng Chuyển Trang Với `template.tsx` vs `layout.tsx`

## Mục tiêu

- Hiểu sự khác biệt cốt lõi giữa `layout.tsx` (giữ nguyên state/DOM khi chuyển route) và `template.tsx` (remount mới hoàn toàn mỗi lần chuyển route).
- Tạo hiệu ứng **fade-in + tuyết rơi nhẹ** tự động chạy lại mỗi khi người dùng điều hướng giữa các trang.

## Tại sao `template.tsx` luôn chạy lại hiệu ứng?

| File | Hành vi khi chuyển route | Dùng khi nào |
| --- | --- | --- |
| `layout.tsx` | **Không remount** — giữ nguyên state, scroll, DOM | Navbar, Sidebar, Footer, ThemeProvider |
| `template.tsx` | **Remount mới** mỗi lần chuyển route (tạo React key mới) | Animation chuyển trang, reset state form, log page view |

Vì `template.tsx` được mount lại từ đầu ở mỗi navigation, các CSS animation gắn trên wrapper của nó sẽ tự động kích hoạt lại mà không cần viết logic lắng nghe `usePathname()`.

---

## Bước 1: Thêm keyframes vào `apps/web-sample-mini/src/app/globals.css`

Mở `apps/web-sample-mini/src/app/globals.css` và thêm đoạn CSS sau vào cuối file:

```css
@keyframes pageFadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes snowFall {
  0% {
    transform: translateY(-10vh) translateX(0);
    opacity: 0.9;
  }
  100% {
    transform: translateY(100vh) translateX(20px);
    opacity: 0.2;
  }
}

.page-enter {
  animation: pageFadeIn 0.35s ease-out both;
}

.snowflake {
  position: fixed;
  top: -10px;
  pointer-events: none;
  z-index: 50;
  font-size: 14px;
  animation-name: snowFall;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
```

---

## Bước 2: Tạo `apps/web-sample-mini/src/app/template.tsx`

Tạo file mới `apps/web-sample-mini/src/app/template.tsx`:

```tsx
"use client";

import type { ReactNode } from "react";

const FLAKES = [
  { left: "10%", delay: "0s", duration: "2.4s" },
  { left: "28%", delay: "0.2s", duration: "2.8s" },
  { left: "48%", delay: "0.1s", duration: "2.2s" },
  { left: "68%", delay: "0.35s", duration: "2.6s" },
  { left: "86%", delay: "0.15s", duration: "2.5s" },
];

export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="page-enter">
      {/* Hiệu ứng tuyết rơi nhẹ — chỉ chạy lại khi template remount */}
      <div aria-hidden="true">
        {FLAKES.map((flake) => (
          <span
            key={flake.left}
            className="snowflake"
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          >
            *
          </span>
        ))}
      </div>

      {children}
    </div>
  );
}
```

---

## Bước 3: Kiểm tra

1. Chạy dev server:
   ```bash
   pnpm --filter @repo/web-sample-mini dev
   ```
2. Mở `http://localhost:3001`, sau đó bấm chuyển qua lại giữa các trang (ví dụ `/` → `/template-demo` hoặc bất kỳ route nào bạn đã tạo ở Bài 03).
3. Quan sát:
   - Header/Layout giữ nguyên, không bị nhấp nháy.
   - Nội dung trang luôn fade-in từ dưới lên và 5 bông tuyết `*` rơi lại từ đầu mỗi lần chuyển route.

> **Lưu ý:** Nếu đặt cùng đoạn code này vào `layout.tsx`, hiệu ứng sẽ chỉ chạy **1 lần duy nhất** khi tải trang lần đầu.
