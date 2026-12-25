# Bài 10.2: So Sánh 3 Cách Làm Form (`useState` vs `react-hook-form` vs `FormProvider` + Component Tự Bọc)

## Mục tiêu

- Đặt **3 cách làm form** cạnh nhau trên **cùng một schema** `createPostSchema` (`title`, `content`) từ Bài 10 để thấy rõ từng bước đã bỏ đi gì và còn lặp lại gì.
- Biết cách tự bọc `<FormInput>` / `<FormTextarea>` gọn nhẹ bằng `FormProvider` + `useFormContext`.
- Phân biệt rõ thứ gì **có sẵn** trong `react-hook-form`, thứ gì **tự viết**, và thứ gì đến từ **`shadcn/ui`**.
- Nắm mốc chuyển đổi thực tế để chọn đúng cách ngay từ đầu, không làm quá tay cho form nhỏ và không tự khổ với form lớn.

---

## Schema dùng chung (từ Bài 10)

Cả 3 cách dưới đây đều dùng đúng schema `createPostSchema` tại `apps/web-sample-mini/src/lib/schemas/post.ts`:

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
```

---

## Bảng so sánh nhanh 3 cách

| Tiêu chí | Cách 1: `useState` + `safeParse` | Cách 2: `useForm` + `register` + `zodResolver` | Cách 3: `FormProvider` + `<FormInput>` / `<FormTextarea>` |
| --- | --- | --- | --- |
| Quản lý state | Tự tạo `useState` cho từng field và `errors` | `react-hook-form` tự quản lý bên trong | `react-hook-form` tự quản lý, truyền qua Context |
| Re-render khi gõ | Cả component form re-render mỗi phím gõ | Rất ít (dùng `ref` / uncontrolled mặc định) | Rất ít (tách riêng theo field dùng context) |
| Validate Zod | Tự gọi `createPostSchema.safeParse(...)` và `flatten()` | Tự động qua `resolver: zodResolver(createPostSchema)` | Tự động qua `zodResolver(createPostSchema)` |
| `onSubmit` | Tự `e.preventDefault()`, tự gom object từ state | `handleSubmit(onSubmit)` lo sẵn preventDefault + validate + truyền `values` đã đúng type | Giống Cách 2 (`methods.handleSubmit(onSubmit)`) |
| Reset form | Tự gọi `setTitle("")`, `setContent("")`, `setErrors({})` | Gọi 1 dòng `reset()` (về `defaultValues`) | Gọi 1 dòng `methods.reset()` |
| Lặp HTML (`label` + `input` + error) | Lặp ở **mỗi field** | Vẫn lặp ở **mỗi field** | **Hết lặp** — đóng gói trong `<FormInput>` / `<FormTextarea>` |
| Phù hợp khi nào | Form cực nhỏ (1–2 ô, ví dụ search box, newsletter) | Form vừa (3–5 field), chỉ dùng 1 nơi | App có nhiều form / form dài (5+ field), cần UI đồng nhất |

---

## Cách 1: Thủ công (`useState` + `zod` `safeParse`)

Bạn tự làm **tất cả mọi thứ**: giữ từng state, gắn `value` / `onChange`, chặn reload trang, gọi `safeParse`, làm phẳng lỗi bằng `flatten()`, và tự reset từng ô.

```tsx
"use client";

import { useState, type FormEvent } from "react";
import { createPostSchema, type CreatePostInput } from "@/lib/schemas/post";

type FieldErrors = Partial<Record<keyof CreatePostInput, string[]>>;

export function PostFormManual() {
  // 1. Tự tạo state cho từng field và lỗi
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    // 2. Tự chặn reload trang
    e.preventDefault();

    // 3. Tự validate bằng safeParse + flatten()
    const parsed = createPostSchema.safeParse({ title, content });
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setErrors({});

    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    // 4. Tự reset từng ô một
    setTitle("");
    setContent("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1">
        <label htmlFor="title" className="block text-sm font-medium">
          Tiêu đề
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="Nhập tối thiểu 3 ký tự"
        />
        {errors.title?.[0] && (
          <p className="text-xs text-red-600">{errors.title[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="content" className="block text-sm font-medium">
          Nội dung
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          rows={4}
          placeholder="Nhập tối thiểu 10 ký tự"
        />
        {errors.content?.[0] && (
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
  );
}
```

**Điểm dễ thấy ở Cách 1:**
- Có 2 field mà đã cần `useState` riêng cho `title`, `content`, `errors`.
- Phải tự viết `onChange={(e) => set...}`, `e.preventDefault()`, `safeParse()`, `flatten()`.
- Submit xong phải tự gọi `setTitle("")`, `setContent("")`.

---

## Cách 2: React Hook Form cơ bản (`useForm` + `register` + `zodResolver`)

Đây chính là cách ở Bài 10.1. Thay vì tự quản lý state, bạn giao toàn bộ phần đó cho `useForm` + `zodResolver`.

```tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPostSchema, type CreatePostInput } from "@/lib/schemas/post";

export function PostFormRhfBasic() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { title: "", content: "" },
  });

  async function onSubmit(values: CreatePostInput) {
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    reset();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Vẫn phải lặp cấu trúc div -> label -> input -> error */}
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

      {/* Lặp lại y hệt cho content */}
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

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {isSubmitting ? "Đang gửi..." : "Gửi bài viết"}
      </button>
    </form>
  );
}
```

**So với Cách 1:**
- **Đã biến mất:** `useState` cho từng field, `onChange`, `e.preventDefault()`, `safeParse`, `flatten()`, `setTitle("")` / `setContent("")`. Được tặng thêm `isSubmitting` và type chuẩn ở `values`.
- **Vẫn còn lặp:** khối `<div>` + `<label>` + `<input>`/`<textarea>` + `{errors.xxx && <p>...</p>}` cho từng ô nhập.

---

## Cách 3: React Hook Form + `FormProvider` + tự bọc `<FormInput>` / `<FormTextarea>`

Nếu dự án có nhiều form, bạn gói phần HTML lặp lại ở Cách 2 vào component riêng và dùng `useFormContext` để component con tự lấy `register` và `errors` từ `<FormProvider>`.

### 3.1. Tự tạo component dùng lại (`src/components/form-fields.tsx`)

```tsx
"use client";

import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { useFormContext } from "react-hook-form";

type FormInputProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
};

export function FormInput({ name, label, className = "", ...props }: FormInputProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const errorMessage = errors[name]?.message as string | undefined;

  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        {...register(name)}
        className={`w-full rounded border px-3 py-2 text-sm ${className}`}
        {...props}
      />
      {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}
    </div>
  );
}

type FormTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  name: string;
  label: string;
};

export function FormTextarea({
  name,
  label,
  className = "",
  ...props
}: FormTextareaProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const errorMessage = errors[name]?.message as string | undefined;

  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={name}
        {...register(name)}
        className={`w-full rounded border px-3 py-2 text-sm ${className}`}
        {...props}
      />
      {errorMessage && <p className="text-xs text-red-600">{errorMessage}</p>}
    </div>
  );
}
```

> Lưu ý: ví dụ trên giữ thật tối giản để dễ học. Với field lồng nhau như `author.name`, nên dùng `get(errors, name)` hoặc `Controller` thay vì `errors[name]`.

### 3.2. Form dùng lại cực gọn

```tsx
"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createPostSchema, type CreatePostInput } from "@/lib/schemas/post";
import { FormInput, FormTextarea } from "@/components/form-fields";

export function PostFormWrapped() {
  const methods = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { title: "", content: "" },
  });

  async function onSubmit(values: CreatePostInput) {
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    methods.reset();
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <FormInput
          name="title"
          label="Tiêu đề"
          placeholder="Nhập tối thiểu 3 ký tự"
        />
        <FormTextarea
          name="content"
          label="Nội dung"
          rows={4}
          placeholder="Nhập tối thiểu 10 ký tự"
        />

        <button
          type="submit"
          disabled={methods.formState.isSubmitting}
          className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {methods.formState.isSubmitting ? "Đang gửi..." : "Gửi bài viết"}
        </button>
      </form>
    </FormProvider>
  );
}
```

Nhìn vào JSX của form: chỉ còn mô tả **cái gì cần nhập** (`title`, `content`), không còn một dòng nào lặp `label`, `register`, hay hiển thị lỗi.

---

## Phân biệt rõ: thứ gì có sẵn vs tự viết vs `shadcn/ui`

Rất nhiều người mới tưởng `<FormInput>` hay `<FormItem>` là của `react-hook-form`. Thực tế ranh giới rất rõ ràng:

| Nguồn | Bao gồm những gì | Vai trò |
| --- | --- | --- |
| **Có sẵn trong `react-hook-form`** | `useForm`, `register`, `handleSubmit`, `formState`, `FormProvider`, `useFormContext`, `Controller`, `useFieldArray`, `reset`, `setError`... | **Logic & state** của form (không có chút HTML/CSS nào). |
| **Tự viết trong dự án** | `<FormInput>`, `<FormTextarea>`, `<FormSelect>`, `<FormCheckbox>`... | **UI bọc lại** theo thiết kế riêng của team, gọi `useFormContext()` hoặc `Controller` bên trong. |
| **Từ `shadcn/ui` (`components/ui/form.tsx`)** | `<Form>`, `<FormField>`, `<FormItem>`, `<FormLabel>`, `<FormControl>`, `<FormMessage>` | **Bộ wrapper sẵn** (thực chất `<Form>` = `FormProvider`, `<FormField>` = `Controller`, phần còn lại lo layout + `aria-*` / `htmlFor` + hiện lỗi). |

---

## Mốc chuyển đổi thực tế (khi nào chọn cách nào?)

1. **Chọn Cách 1 (`useState` + `safeParse`)** khi: form chỉ có **1–2 ô**, không có validate phức tạp, không cần `isDirty`/`isSubmitting` cầu kỳ (ví dụ: ô tìm kiếm, form nhập email nhận tin).
2. **Chọn Cách 2 (`useForm` + `register` + `zodResolver`)** khi: form có **3+ ô**, cần hiệu năng tốt, validate chặt chẽ với Zod hoặc xử lý lỗi server — nhưng form đó chỉ xuất hiện ở 1 màn hình.
3. **Chọn Cách 3 (`FormProvider` + `<FormInput>` / `<FormTextarea>` hoặc `shadcn/ui Form`)** khi: dự án có **nhiều form** dùng chung giao diện (admin, dashboard, tạo/sửa nhiều loại dữ liệu) và bạn bắt đầu thấy mình copy-paste khối `label` + `input` + `error` từ file này sang file khác.

> **Mẹo nhớ nhanh:** Bắt đầu gọn nhất có thể. Đừng dựng hệ thống wrapper phức tạp khi cả app chỉ có 1 form; nhưng ngay khi bạn copy-paste field thứ 3 sang file thứ 2, đó là lúc lên Cách 3.
