async function fakeFetchPost() {
  await new Promise((r) => setTimeout(r, 800));
  return {
    title: "Vòng đời Next.js App Router",
    content: "Trang này chờ 800ms trên Server rồi mới stream HTML xuống.",
  };
}

export default async function Lesson04Page() {
  const post = await fakeFetchPost();

  return (
    <article className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}