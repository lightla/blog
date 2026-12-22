/*
PATH: apps/web-sample/BasicTypescript.tsx
MỤC TIÊU: Nắm các kiến thức nền tảng nhất của TypeScript / JS module cho newbie.
  - import / export luôn tính theo FILE (module), đặt ở cấp ngoài cùng (top-level).
  - KHÔNG được viết `export` hay `import` tĩnh bên trong thân một function.
*/

import React from "react";

// ================================================================================
// [1] BIẾN & KIỂU CƠ BẢN (primitive types)
// ================================================================================
const title: string = "Học TypeScript";
const views: number = 100;
const isPublished: boolean = true;

// TypeScript tự suy ra kiểu (type inference) — không nhất thiết phải ghi kiểu mọi lúc
const autoText = "tự hiểu là string";

// ================================================================================
// [2] MẢNG & OBJECT (type / interface)
// ================================================================================
const tags: string[] = ["nextjs", "typescript"];

type Post = {
  id: number;
  title: string;
  draft?: boolean; // dấu ? nghĩa là có thể có hoặc không (optional)
};

const samplePost: Post = {
  id: 1,
  title: "Bài đầu tiên",
};

// ================================================================================
// [3] FUNCTION (kiểu tham số & kiểu trả về)
// ================================================================================
function formatTitle(post: Post): string {
  return post.draft ? `[Nháp] ${post.title}` : post.title;
}

// ================================================================================
// [4] UNION TYPE (1 trong nhiều giá trị cho phép — cực hay dùng trong Next/Tailwind)
// ================================================================================
type Theme = "light" | "dark" | "sepia";
const currentTheme: Theme = "light"; // gõ "abc" sẽ báo đỏ ngay

// ================================================================================
// [5] EXPORT (named export) — xuất NHIỀU thứ từ 1 file
//  - Cách import ở file khác:
//      import { title, formatTitle, type Post } from "./BasicTypescript";
//  - Phải gọi đúng tên trong { } (muốn đổi tên thì dùng `as`: formatTitle as fmt)
// ================================================================================
export { title, views, isPublished, autoText, tags, samplePost, formatTitle, currentTheme };
export type { Post, Theme };

// ================================================================================
// [6] EXPORT DEFAULT — xuất 1 thứ CHÍNH duy nhất của file
//  - Cách import ở file khác (đặt tên gì cũng được, không cần { }):
//      import MyDemo from "./BasicTypescript";
//  - Next.js bắt dùng export default cho page.tsx, layout.tsx, loading.tsx...
// ================================================================================
export default function BasicTypescriptDemo() {
  return (
    <div>
      <h1>{formatTitle(samplePost)}</h1>
      <p>Theme: {currentTheme}</p>
      <p>Tags: {tags.join(", ")}</p>
    </div>
  );
}
