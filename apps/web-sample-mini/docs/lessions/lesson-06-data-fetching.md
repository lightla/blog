# Bài 06: Data Fetching, Caching & `not-found.tsx`

- **Mục tiêu:** Phân biệt 3 chế độ cache của `fetch` (`force-cache`, `no-store`, `revalidate`) và xử lý đầy đủ `loading.tsx`, `error.tsx`, `not-found.tsx`.
- **Nguồn gốc:** `apps/web-sample/data-fetching.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/types/post.ts`
- `apps/web-sample-mini/src/lib/posts.ts`
- `apps/web-sample-mini/src/app/lesson-06/[slug]/not-found.tsx`
- `apps/web-sample-mini/src/app/lesson-06/[slug]/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/types/post.ts`

```ts
export type CacheMode = "force-cache" | "no-store" | "revalidate";

export type FetchedPost = {
  title: string;
  body: string;
  cacheStrategy: string;
  fetchedAt: string;
};
```

### 2. Tạo `apps/web-sample-mini/src/lib/posts.ts`

```ts
import type { CacheMode, FetchedPost } from "@/types/post";

export async function fetchPostByMode(
  slug: string,
  mode: CacheMode
): Promise<FetchedPost | null> {
  if (slug === "missing-post") return null;

  await new Promise((resolve) => setTimeout(resolve, 250));

  if (mode === "force-cache") {
    return {
      title: `[force-cache] ${slug}`,
      body: "Cache lâu dài (SSG), hợp bài viết tĩnh hoặc docs.",
      cacheStrategy: 'cache: "force-cache"',
      fetchedAt: "cached-at-build-time",
    };
  }

  if (mode === "no-store") {
    return {
      title: `[no-store] ${slug}`,
      body: "Luôn lấy mới mỗi request (SSR), hợp dữ liệu realtime.",
      cacheStrategy: 'cache: "no-store"',
      fetchedAt: new Date().toISOString(),
    };
  }

  return {
    title: `[revalidate: 60] ${slug}`,
    body: "Cache 60 giây rồi tự làm mới nền (ISR).",
    cacheStrategy: "next: { revalidate: 60 }",
    fetchedAt: new Date().toISOString(),
  };
}
```

### 3. Tạo `apps/web-sample-mini/src/app/lesson-06/[slug]/not-found.tsx`

```tsx
export default function PostNotFound() {
  return (
    <div className="mx-auto max-w-2xl space-y-2 p-8">
      <h2 className="text-xl font-bold">404 — Không tìm thấy bài viết</h2>
      <p>Kiểm tra lại đường dẫn hoặc thử slug khác.</p>
    </div>
  );
}
```

### 4. Tạo `apps/web-sample-mini/src/app/lesson-06/[slug]/page.tsx`

```tsx
import { notFound } from "next/navigation";
import { fetchPostByMode } from "@/lib/posts";

export default async function Lesson06Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchPostByMode(slug, "revalidate");

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p>{post.body}</p>
      <footer className="text-sm text-zinc-500">
        {post.cacheStrategy} | {post.fetchedAt}
      </footer>
    </article>
  );
}
```

## Giải thích ngắn

- Từ **Next.js 15+**, `fetch()` mặc định là **không cache** (`no-store`). Muốn cache phải khai báo tường minh `cache: "force-cache"` hoặc `next: { revalidate: 60 }`.
- Gọi `notFound()` từ `next/navigation` sẽ tự render `not-found.tsx` gần nhất.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-06/hello-next` → thấy dữ liệu bài viết.
2. Mở `http://localhost:3001/lesson-06/missing-post` → thấy trang 404 tùy chỉnh.
