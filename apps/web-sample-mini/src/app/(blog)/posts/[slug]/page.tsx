
type PostPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

// Next.js 15+: params và searchParams là Promise -> phải await
export default async function PostDetailPage({
  params,
  searchParams,
}: PostPageProps) {
  const { slug } = await params;
  const { tab } = await searchParams;

  return (
    <article className="space-y-2">
      <h1 className="text-2xl font-bold">Slug bài viết: {slug}</h1>
      <p>Tab đang mở: {tab ?? "content"}</p>
    </article>
  );
}