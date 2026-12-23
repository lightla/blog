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