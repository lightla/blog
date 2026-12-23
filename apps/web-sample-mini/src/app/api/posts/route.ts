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