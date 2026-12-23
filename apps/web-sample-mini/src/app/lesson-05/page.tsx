

import { ClientModal } from "@/components/posts/ClientModal";
import { LikeButton } from "@/components/posts/LikeButton";
import { PostSummary } from "@/components/posts/PostSummary";
import { WindowWidthBadge } from "@/components/posts/WindowWidthBadge";

export default function Lesson05Page() {
  const title = "Server vs Client Component";

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      <PostSummary title={title} />
      <LikeButton initialCount={12} />

      {/* Pattern children: PostSummary vẫn giữ là Server Component */}
      <ClientModal title="Mở tóm tắt (Client wrapper)">
        <PostSummary title={title} />
      </ClientModal>

      <WindowWidthBadge />
    </main>
  );
}