import type { CacheMode, FetchedPost } from "@/types/post";

export async function fetchPostByMode(
  slug: string,
  mode: CacheMode
): Promise<FetchedPost | null> {
  if (slug === "missing-post") return null;

  await new Promise((resolve) => setTimeout(resolve, 250));

  if (mode === "force-cache") {
    return {
      title: `[force-cache] ${slug}`,
      body: "Cache lâu dài (SSG), hợp bài viết tĩnh hoặc docs.",
      cacheStrategy: 'cache: "force-cache"',
      fetchedAt: "cached-at-build-time",
    };
  }

  if (mode === "no-store") {
    return {
      title: `[no-store] ${slug}`,
      body: "Luôn lấy mới mỗi request (SSR), hợp dữ liệu realtime.",
      cacheStrategy: 'cache: "no-store"',
      fetchedAt: new Date().toISOString(),
    };
  }

  return {
    title: `[revalidate: 60] ${slug}`,
    body: "Cache 60 giây rồi tự làm mới nền (ISR).",
    cacheStrategy: "next: { revalidate: 60 }",
    fetchedAt: new Date().toISOString(),
  };
}