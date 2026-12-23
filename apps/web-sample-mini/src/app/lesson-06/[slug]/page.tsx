import { notFound } from "next/navigation";
import { fetchPostByMode } from "@/lib/posts";

export default async function Lesson06Page({
 params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchPostByMode(slug, "revalidate");

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p>{post.body}</p>
      <footer className="text-sm text-zinc-500">
        {post.cacheStrategy} | {post.fetchedAt}
      </footer>
    </article>
  );
}