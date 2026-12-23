# Bài 01: TypeScript cơ bản & Module (`import` / `export`)

- **Mục tiêu:** Nắm vững kiểu dữ liệu nguyên thủy, `type`, function, union type, và phân biệt `export` (named) với `export default`.
- **Nguồn gốc:** `apps/web-sample/basic-typescript.tsx`

## File đích trong `apps/web-sample-mini`

- `apps/web-sample-mini/src/lib/basic-ts-demo.ts`
- `apps/web-sample-mini/src/app/lesson-01/page.tsx`

## Code thực hành

### 1. Tạo `apps/web-sample-mini/src/lib/basic-ts-demo.ts`

```ts
// [1] Kiểu cơ bản (primitive types)
const title: string = "Học TypeScript";
const views: number = 100;
const isPublished: boolean = true;

// TypeScript tự suy ra kiểu (type inference)
const autoText = "tự hiểu là string";

// [2] Mảng & Object (type)
const tags: string[] = ["nextjs", "typescript"];

type Post = {
  id: number;
  title: string;
  draft?: boolean; // dấu ? nghĩa là optional
};

const samplePost: Post = {
  id: 1,
  title: "Bài đầu tiên",
};

// [3] Function (kiểu tham số & kiểu trả về)
function formatTitle(post: Post): string {
  return post.draft ? `[Nháp] ${post.title}` : post.title;
}

// [4] Union type (1 trong nhiều giá trị cho phép)
type Theme = "light" | "dark" | "sepia";
const currentTheme: Theme = "light";

// [5] Named export — xuất nhiều thứ từ 1 file
export { title, views, isPublished, autoText, tags, samplePost, formatTitle, currentTheme };
export type { Post, Theme };
```

### 2. Tạo `apps/web-sample-mini/src/app/lesson-01/page.tsx`

```tsx
import {
  currentTheme,
  formatTitle,
  samplePost,
  tags,
} from "@/lib/basic-ts-demo";

// Next.js bắt buộc `export default` cho page.tsx
export default function Lesson01Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{formatTitle(samplePost)}</h1>
      <p>Theme: {currentTheme}</p>
      <p>Tags: {tags.join(", ")}</p>
    </main>
  );
}
```

## Giải thích ngắn

- `import` / `export` luôn đặt ở cấp ngoài cùng (top-level) của file, không đặt trong thân hàm.
- Named export (`export { ... }`) khi import phải đặt trong `{ }`, còn `export default` import tự đặt tên không cần `{ }`.
- `type Theme = "light" | "dark" | "sepia"` giúp chặn lỗi gõ sai giá trị ngay lúc code.

## Kiểm tra

1. Mở `http://localhost:3001/lesson-01`.
2. Bạn sẽ thấy tiêu đề `Bài đầu tiên`, `Theme: light`, và `Tags: nextjs, typescript`.
