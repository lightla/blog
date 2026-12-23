
export type CacheMode = "force-cache" | "no-store" | "revalidate";

export type FetchedPost = {
  title: string;
  body: string;
  cacheStrategy: string;
  fetchedAt: string;
};