# Bài 10.1: Kết Hợp `zod` Với `react-hook-form`

## Mục tiêu

- Nâng cấp form từ `useState` (Bài 10) lên `react-hook-form` để giảm re-render và code gọn hơn.
- Kết nối schema `zod` làm **Single Source of Truth** thông qua `zodResolver` và suy luận kiểu tự động bằng `z.infer`.
- Xử lý trơn tru các case thực tế: input kiểu `number`, `defaultValues`, `reset`, `Controller` cho custom UI component, validate chéo nhiều trường (`refine` / `superRefine` với `path`), và lỗi từ server (`setError`).

---

## Vì sao nên kết hợp `zod` + `react-hook-form`?

Ở Bài 10, mỗi ô `<input>` dùng `useState` (controlled component): mỗi lần gõ 1 ký tự, cả component form đều re-render. Khi form có 10–20 field hoặc logic phức tạp, cách này dài dòng và dễ chậm.

| Tiêu chí | `useState` + `safeParse` (Bài 10) | `react-hook-form` + `zod` |
| --- | --- | --- |
| Cơ chế | Controlled (re-render mỗi phím gõ) | Uncontrolled mặc định (dùng `ref`, rất ít re-render) |
| Nguồn sự thật (Validation) | Tự gọi `safeParse` trong `handleSubmit` | `zodResolver(schema)` tự động chạy theo `mode` |
| TypeScript | Tự khai báo `FieldErrors` thủ công | Tự suy luận từ `z.infer<typeof schema>` |
| Quản lý trạng thái form | Tự tạo state cho loading, dirty, errors | Có sẵn `formState` (`errors`, `isSubmitting`, `isDirty`...) |

> **Tóm lại:** `react-hook-form` lo **hiệu năng & trạng thái form**, `zod` lo **luật validate & TypeScript type** dùng chung cả Frontend lẫn Backend.

---

## Bước 1: Cài đặt thư viện

Hiện tại `apps/web-sample-mini/package.json` chưa cài sẵn `zod`, `react-hook-form` và `@hookform/resolvers`. Cài đặt cả 3 (nếu bạn đã cài `zod` ở Bài 10 thì vẫn chạy lệnh này được bình thường):

```bash
pnpm --filter @repo/web-sample-mini add react-hook-form @hookform/resolvers zod
```

- `react-hook-form`: quản lý form state và `register` / `Controller`.
- `@hookform/resolvers`: cầu nối để `react-hook-form` hiểu schema của `zod`.
- `zod`: định nghĩa schema và suy luận kiểu TypeScript.

---

## Bước 2: Dùng lại schema & suy luận TypeScript type

Dùng lại `createPostSchema` ở `apps/web-sample-mini/src/lib/schemas/post.ts` (đã tạo ở Bài 10):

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

Vì `CreatePostInput` được sinh ra từ `z.infer<typeof createPostSchema>`, bạn **không bao giờ** phải sửa type ở 2 nơi khi thêm hoặc đổi trường.

---

## Bước 3: Tạo form với `zodResolver` tại `apps/web-sample-mini/src/app/rhf-demo/page.tsx`

Ví dụ này dùng lại API `POST /api/posts` từ Bài 10:

```tsx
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
```

> Lưu ý thuộc tính `noValidate` trên `<form>`: tắt popup validate mặc định của trình duyệt để luôn hiển thị thông báo lỗi tiếng Việt đồng nhất từ `zod`.

---

## Bước 4: Xử lý các tình huống thường gặp

### 4.1. Input kiểu `number` (`valueAsNumber` vs `z.coerce.number()`)

HTML `<input type="number" />` luôn trả về `string` theo mặc định, trong khi schema thường cần `number`. Có 2 cách phổ biến:

**Cách 1 (khuyên dùng cho form): `{ valueAsNumber: true }`**

```ts
const schema = z.object({
  readingMinutes: z
    .number({ invalid_type_error: "Vui lòng nhập số phút hợp lệ" })
    .int("Phải là số nguyên")
    .min(1, "Tối thiểu 1 phút"),
});
```

```tsx
<input
  type="number"
  {...register("readingMinutes", { valueAsNumber: true })}
/>
```

- Khi ô trống, `valueAsNumber` trả về `NaN` và `zod` tự bắn lỗi `invalid_type_error`.
- Schema giữ nguyên `z.number()` thuần túy, type đầu vào/đầu ra hoàn toàn khớp nhau.

**Cách 2: `z.coerce.number()`**

```ts
const schema = z.object({
  readingMinutes: z.coerce.number().min(1, "Tối thiểu 1 phút"),
});
```

> Lưu ý: với `z.coerce.number()`, chuỗi rỗng `""` sẽ bị ép thành `0` (nên `.min(1)` sẽ chặn được, nhưng nếu field `.min(0)` thì ô trống lại vô tình hợp lệ). Nếu dùng `zod` v3/v4 cùng `zodResolver`, đôi khi TypeScript báo lệch giữa `z.input` và `z.output` — khi đó ưu tiên Cách 1 hoặc truyền 2 type rõ ràng cho `useForm`.

---

### 4.2. Custom UI Component (`Controller`)

`register` chỉ hoạt động với thẻ HTML gốc (`input`, `textarea`, `select`) có hỗ trợ `ref`. Với component tùy biến (như `Select`, `Checkbox`, `Switch`, `DatePicker` của `shadcn/ui` hoặc thư viện bên thứ 3), dùng `Controller`:

```tsx
import { Controller, useForm } from "react-hook-form";

// Giả sử <CustomCategorySelect value={...} onChange={...} /> là component của bạn
<Controller
  name="category"
  control={control}
  render={({ field, fieldState }) => (
    <div className="space-y-1">
      <CustomCategorySelect
        value={field.value}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
      {fieldState.error && (
        <p className="text-xs text-red-600">{fieldState.error.message}</p>
      )}
    </div>
  )}
/>
```

> Với `shadcn/ui`, component `<FormField>` thực chất là lớp bọc mỏng quanh `Controller` của `react-hook-form`.

---

### 4.3. Validate chéo nhiều trường (`refine` / `superRefine` với `path`)

Ví dụ form đăng ký có `password` và `confirmPassword`. Dùng `.refine()` (1 lỗi) hoặc `.superRefine()` (nhiều lỗi tùy biến) và chỉ định `path` để lỗi gắn đúng vào ô cần hiển thị:

```ts
import { z } from "zod";

export const registerSchema = z
  .object({
    email: z.string().email("Email không hợp lệ"),
    password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"], // Gắn lỗi vào errors.confirmPassword
  });

// Nếu cần trả nhiều lỗi cùng lúc, dùng superRefine:
// .superRefine((data, ctx) => {
//   if (data.password !== data.confirmPassword) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: "Mật khẩu xác nhận không khớp",
//       path: ["confirmPassword"],
//     });
//   }
// });
```

Nếu quên truyền `path`, lỗi sẽ không nằm ở `errors.confirmPassword` nên UI sẽ không hiển thị ngay dưới ô nhập.

---

### 4.4. Xử lý lỗi async / lỗi từ server với `setError`

Dùng `setError` khi chỉ server mới biết lỗi (ví dụ: email đã tồn tại, slug bị trùng, token hết hạn):

```ts
// Lỗi gắn vào 1 field cụ thể
setError("title", {
  type: "server",
  message: "Tiêu đề này đã tồn tại trên hệ thống",
});

// Lỗi chung cho cả form (hiển thị qua errors.root.message)
setError("root", {
  type: "server",
  message: "Không thể kết nối máy chủ, vui lòng thử lại sau.",
});
```

Mẹo: khi user sửa lại ô bị lỗi và submit lại, `react-hook-form` tự xóa lỗi khi validation pass. Nếu lỗi `root` vẫn còn từ lần submit trước, gọi `clearErrors("root")` ở đầu hàm `onSubmit` hoặc khi bắt đầu request mới.

---

## Bước 5: Kiểm tra

1. Chạy `pnpm --filter @repo/web-sample-mini dev`.
2. Mở `http://localhost:3001/rhf-demo`.
3. Bấm **Gửi bài viết** khi bỏ trống để thấy lỗi tiếng Việt từ `createPostSchema` qua `zodResolver`.
4. Nhập dữ liệu hợp lệ và gửi:
   - Nút chuyển sang **Đang gửi...** (`isSubmitting`).
   - Thành công trả về JSON `201 Created` và form tự xóa sạch nhờ `reset()`.
5. Mở `http://localhost:3001/api/posts` để xác nhận bài viết mới đã được lưu.

---

## Tổng kết, Best Practices & Lỗi thường gặp

### Best Practices

- **Luôn khai báo `defaultValues`**: tránh cảnh báo uncontrolled → controlled của React và giúp `reset()` hoạt động chính xác.
- **Một schema duy nhất**: giữ schema ở `src/lib/schemas/...` và import vào cả API Route lẫn Client Form.
- **Tái sử dụng type bằng `z.infer`**: không viết lại interface thủ công song song với schema.
- **Dùng `isSubmitting` để khóa nút submit**: tránh người dùng bấm đúp gây gửi 2 request trùng nhau.

### Lỗi thường gặp

- **Quên `"use client"`**: `useForm` sử dụng React hooks nên bắt buộc nằm trong Client Component.
- **Quên `path` trong `.refine()` / `.superRefine()`**: lỗi validate chéo không hiện ở field mong muốn.
- **Dùng `valueAsNumber` với ô rỗng không có message**: sẽ hiện lỗi tiếng Anh mặc định `Expected number, received nan` thay vì thông báo tiếng Việt thân thiện.
- **Hiển thị `errors.title` thay vì `errors.title.message`**: trong `react-hook-form`, `errors.title` là object `{ type, message, ref }`, không phải string.
- **Dùng `register` cho custom component không forward `ref`**: dữ liệu không đồng bộ hoặc `null`; chuyển sang dùng `Controller`.
