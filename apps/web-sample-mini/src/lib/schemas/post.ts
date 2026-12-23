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