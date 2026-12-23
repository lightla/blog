# Bài 04: Vòng đời Request (`middleware`, `loading`, `error`, `page`)

- **Mục tiêu:** Hiểu thứ tự Next.js lồng các file convention cho một request: `middleware.ts` → `layout.tsx` → `error.tsx` → `loading.tsx` → `page.tsx`.
- **Nguồn gốc:** `apps/web-sample/lifecycle.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/middleware.ts`
- `apps/web-sample-mini/src/app/lesson-04/loading.tsx`
- `apps/web-sample-mini/src/app/lesson-04/error.tsx`
- `apps/web-sample-mini/src/app/lesson-04/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/middleware.ts`

```ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
```

### 2. Tạo `apps/web-sample-mini/src/app/lesson-04/loading.tsx`

```tsx
export default function Loading() {
  return <p className="p-8 text-zinc-500">Đang tải bài viết...</p>;
}
```

### 3. Tạo `apps/web-sample-mini/src/app/lesson-04/error.tsx`

```tsx
"use client";

export default function ErrorUI({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="space-y-3 p-8">
      <p className="text-red-600">Có lỗi: {error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded border px-3 py-1 text-sm"
      >
        Thử lại
      </button>
    </div>
  );
}
```

### 4. Tạo `apps/web-sample-mini/src/app/lesson-04/page.tsx`

```tsx
async function fakeFetchPost() {
  await new Promise((r) => setTimeout(r, 800));
  return {
    title: "Vòng đời Next.js App Router",
    content: "Trang này chờ 800ms trên Server rồi mới stream HTML xuống.",
  };
}

export default async function Lesson04Page() {
  const post = await fakeFetchPost();

  return (
    <article className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}
```

## Giải thích ngắn

- `middleware.ts` là file convention duy nhất nằm **ngoài** `src/app/`, chạy trước khi vào bất kỳ route nào khớp `matcher`.
- `loading.tsx` tự được Next.js bọc thành `<Suspense fallback={<Loading />}>`.
- `error.tsx` bắt buộc có `"use client"` ở dòng 1 và tự bọc `ErrorBoundary` quanh `page.tsx`.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-04`: bạn sẽ thấy chữ `Đang tải bài viết...` khoảng 0.8s rồi hiện nội dung chính.
2. Mở `http://localhost:3001/admin`: middleware tự redirect về `/`.
