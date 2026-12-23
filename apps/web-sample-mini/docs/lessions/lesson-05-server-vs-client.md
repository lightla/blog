# Bài 05: Server Component vs Client Component

- **Mục tiêu:** Biết cách tách leaf Client Component (`"use client"`), giữ `page.tsx` là Server Component, dùng pattern `children`, và đọc `window` an toàn.
- **Nguồn gốc:** `apps/web-sample/server-vs-client.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/components/posts/PostSummary.tsx`
- `apps/web-sample-mini/src/components/posts/LikeButton.tsx`
- `apps/web-sample-mini/src/components/posts/ClientModal.tsx`
- `apps/web-sample-mini/src/components/posts/WindowWidthBadge.tsx`
- `apps/web-sample-mini/src/app/lesson-05/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/components/posts/PostSummary.tsx`

```tsx
export function PostSummary({ title }: { title: string }) {
  return (
    <aside className="rounded border p-3 text-sm">
      <strong>Tóm tắt (Server Component):</strong> {title} — 0KB JS gửi xuống browser.
    </aside>
  );
}
```

### 2. Tạo `apps/web-sample-mini/src/components/posts/LikeButton.tsx`

```tsx
"use client";

import { useState } from "react";

export function LikeButton({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);

  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      className="rounded bg-zinc-900 px-3 py-1.5 text-sm text-white"
    >
      Thích ({count})
    </button>
  );
}
```

### 3. Tạo `apps/web-sample-mini/src/components/posts/ClientModal.tsx`

```tsx
"use client";

import { useState } from "react";

export function ClientModal({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded border px-3 py-1.5 text-sm"
      >
        {open ? "Đóng hộp thoại" : title}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}
```

### 4. Tạo `apps/web-sample-mini/src/components/posts/WindowWidthBadge.tsx`

```tsx
"use client";

import { useEffect, useState } from "react";

export function WindowWidthBadge() {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    setWidth(window.innerWidth);
  }, []);

  return (
    <p className="text-sm text-zinc-600">
      Độ rộng màn hình: {width === null ? "Đang đo..." : `${width}px`}
    </p>
  );
}
```

### 5. Tạo `apps/web-sample-mini/src/app/lesson-05/page.tsx`

```tsx
import { ClientModal } from "@/components/posts/ClientModal";
import { LikeButton } from "@/components/posts/LikeButton";
import { PostSummary } from "@/components/posts/PostSummary";
import { WindowWidthBadge } from "@/components/posts/WindowWidthBadge";

export default function Lesson05Page() {
  const title = "Server vs Client Component";

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      <PostSummary title={title} />
      <LikeButton initialCount={12} />

      {/* Pattern children: PostSummary vẫn giữ là Server Component */}
      <ClientModal title="Mở tóm tắt (Client wrapper)">
        <PostSummary title={title} />
      </ClientModal>

      <WindowWidthBadge />
    </main>
  );
}
```

## Giải thích ngắn

- Mặc định trong App Router là **Server Component** (không có hook, event hay `window`).
- Chỉ thêm `"use client"` ở component lá thực sự cần tương tác như `LikeButton`.
- Khi bọc Server Component bằng Client wrapper, truyền qua prop `children` từ Server page để không kéo Server Component thành Client.
- Mọi thao tác đọc `window` / `localStorage` phải đặt trong `useEffect` để tránh lỗi SSR.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-05`.
2. Bấm nút `Thích (12)`, bấm `Mở tóm tắt`, và xem độ rộng màn hình hiện đúng pixel.
