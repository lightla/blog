# Bài 03: App Router — Route Group, Layout, Template & Dynamic Route

- **Mục tiêu:** Hiểu cách Next.js map thư mục trong `src/app/` thành URL, phân biệt `layout.tsx` với `template.tsx`, và đọc `params` / `searchParams` trong Next.js 15+.
- **Nguồn gốc:** `apps/web-sample/app-routing.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/app/(blog)/layout.tsx`
- `apps/web-sample-mini/src/app/(blog)/template.tsx`
- `apps/web-sample-mini/src/app/(blog)/posts/[slug]/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/app/(blog)/layout.tsx`

```tsx
export default function BlogGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <nav className="mb-4 border-b pb-2 text-sm text-zinc-500">
        Menu riêng của khu Blog (layout giữ nguyên khi chuyển trang con)
      </nav>
      <main>{children}</main>
    </div>
  );
}
```

### 2. Tạo `apps/web-sample-mini/src/app/(blog)/template.tsx`

```tsx
export default function BlogTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  // Remount mỗi lần chuyển trang con (hữu ích cho animation vào trang)
  return <div className="space-y-4">{children}</div>;
}
```

### 3. Tạo `apps/web-sample-mini/src/app/(blog)/posts/[slug]/page.tsx`

```tsx
type PostPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

// Next.js 15+: params và searchParams là Promise -> phải await
export default async function PostDetailPage({
  params,
  searchParams,
}: PostPageProps) {
  const { slug } = await params;
  const { tab } = await searchParams;

  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">Slug bài viết: {slug}</h1>
      <p>Tab đang mở: {tab ?? "content"}</p>
    </article>
  );
}
```

## Giải thích ngắn

- `(blog)` là **Route Group**: giúp gom nhóm code và gắn layout riêng nhưng **không xuất hiện trên URL**.
- `[slug]` là **Dynamic Route**: tên trong `[]` chính là key của `params`.
- `layout.tsx` giữ nguyên state khi chuyển trang con, còn `template.tsx` sẽ remount lại mỗi lần đổi route.

## Kiểm tra

1. Mở `http://localhost:3001/posts/hello-nextjs?tab=comments`.
2. Kết quả hiện `Slug bài viết: hello-nextjs` và `Tab đang mở: comments`.
