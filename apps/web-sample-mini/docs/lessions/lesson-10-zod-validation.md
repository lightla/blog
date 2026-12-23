# Bài 10: Validate Dữ Liệu End-to-End Với `zod`

## Mục tiêu

- Định nghĩa **1 schema duy nhất** bằng `zod` và dùng chung cho cả API Route lẫn Client Form.
- Sử dụng `safeParse` để xử lý lỗi gọn gàng, không `try/catch` rườm rà.

---

## Bước 1: Cài đặt `zod`

```bash
pnpm --filter @repo/web-sample-mini add zod
```

---

## Bước 2: Tạo schema dùng chung tại `apps/web-sample-mini/src/lib/schemas/post.ts`

```ts
import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().trim().min(3, "Tiêu đề phải có ít nhất 3 ký tự").max(100),
  content: z
    .string()
    .trim()
    .min(10, "Nội dung phải có ít nhất 10 ký tự")
    .max(1000),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

export type PostItem = CreatePostInput & {
  id: string;
  createdAt: string;
};
```

---

## Bước 3: Tạo API Route tại `apps/web-sample-mini/src/app/api/posts/route.ts`

```ts
import { NextResponse } from "next/server";
import { createPostSchema, type PostItem } from "@/lib/schemas/post";

// Lưu tạm trong bộ nhớ server để demo luồng (restart server sẽ reset)
const posts: PostItem[] = [
  {
    id: "1",
    title: "Bài viết mẫu",
    content: "Đây là dữ liệu khởi tạo để test API GET /api/posts.",
    createdAt: new Date().toISOString(),
  },
];

export async function GET() {
  return NextResponse.json({ items: posts });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        message: "Dữ liệu không hợp lệ",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const newPost: PostItem = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  posts.unshift(newPost);

  return NextResponse.json(newPost, { status: 201 });
}
```

---

## Bước 4: Tạo form demo tại `apps/web-sample-mini/src/app/zod-demo/page.tsx`

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { createPostSchema, type PostItem } from "@/lib/schemas/post";

type FieldErrors = Partial<Record<"title" | "content", string[]>>;

export default function ZodDemoPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<PostItem | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(null);

    const parsed = createPostSchema.safeParse({ title, content });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setErrors({});
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    const data = await res.json();
    if (!res.ok) {
      setErrors(data.errors ?? {});
      return;
    }

    setResult(data);
    setTitle("");
    setContent("");
  }

  return (
    <main className="mx-auto max-w-lg space-y-6 p-8">
      <h1 className="text-xl font-bold">Zod Validation Demo</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-sm font-medium">Tiêu đề</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
            placeholder="Nhập tối thiểu 3 ký tự"
          />
          {errors.title && (
            <p className="text-xs text-red-600">{errors.title[0]}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">Nội dung</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
            rows={4}
            placeholder="Nhập tối thiểu 10 ký tự"
          />
          {errors.content && (
            <p className="text-xs text-red-600">{errors.content[0]}</p>
          )}
        </div>

        <button
          type="submit"
          className="rounded bg-zinc-900 px-4 py-2 text-sm text-white"
        >
          Gửi bài viết
        </button>
      </form>

      {result && (
        <pre className="rounded border bg-zinc-50 p-3 text-xs">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </main>
  );
}
```

---

## Bước 5: Kiểm tra

1. Mở `http://localhost:3001/zod-demo`.
2. Bấm **Gửi bài viết** khi bỏ trống để thấy lỗi tiếng Việt từ `createPostSchema`.
3. Nhập dữ liệu hợp lệ và gửi lại để thấy response JSON `201 Created`.
4. Mở `http://localhost:3001/api/posts` để kiểm tra bài viết vừa thêm.
