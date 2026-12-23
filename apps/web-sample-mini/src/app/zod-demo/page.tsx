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
      console.log(parsed);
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