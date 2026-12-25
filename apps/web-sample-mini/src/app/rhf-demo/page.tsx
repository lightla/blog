"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createPostSchema,
  type CreatePostInput,
  type PostItem,
} from "@/lib/schemas/post";

export default function RhfDemoPage() {
  const [result, setResult] = useState<PostItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    // Luôn khai báo defaultValues để reset() và controlled component hoạt động ổn định
    defaultValues: {
      title: "",
      content: "",
    },
  });

  async function onSubmit(values: CreatePostInput) {
    setResult(null);

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await res.json();

    if (!res.ok) {
      // Map lỗi từ API ({ errors: { title?: string[], content?: string[] } }) vào đúng field
      const fieldErrors = data.errors as
        | Partial<Record<keyof CreatePostInput, string[]>>
        | undefined;

      if (fieldErrors) {
        (
          Object.entries(fieldErrors) as [
            keyof CreatePostInput,
              string[] | undefined,
          ][]
        ).forEach(([field, messages]) => {
          if (messages?.[0]) {
            setError(field, { type: "server", message: messages[0] });
          }
        });
      } else {
        setError("root", {
          type: "server",
          message: data.message ?? "Gửi bài viết thất bại, vui lòng thử lại.",
        });
      }
      return;
    }

    setResult(data);
    reset(); // Đưa form về lại defaultValues sau khi submit thành công
  }

  return (
    <main className="mx-auto max-w-lg space-y-6 p-8">
      <h1 className="text-xl font-bold">Zod + React Hook Form Demo</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1">
          <label htmlFor="title" className="block text-sm font-medium">
            Tiêu đề
          </label>
          <input
            id="title"
            {...register("title")}
            className="w-full rounded border px-3 py-2 text-sm"
            placeholder="Nhập tối thiểu 3 ký tự"
          />
          {errors.title && (
            <p className="text-xs text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="content" className="block text-sm font-medium">
            Nội dung
          </label>
          <textarea
            id="content"
            {...register("content")}
            className="w-full rounded border px-3 py-2 text-sm"
            rows={4}
            placeholder="Nhập tối thiểu 10 ký tự"
          />
          {errors.content && (
            <p className="text-xs text-red-600">{errors.content.message}</p>
          )}
        </div>

        {errors.root && (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {errors.root.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {isSubmitting ? "Đang gửi..." : "Gửi bài viết"}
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