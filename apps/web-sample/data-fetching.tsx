/*
PATH: apps/web-sample/data-fetching.tsx
CHỦ ĐỀ: Data Fetching trong Next.js App Router — Caching & Loading/Error/NotFound Boundary
URL: /posts/[slug]

MỖI `function` BÊN DƯỚI ĐẠI DIỆN CHO 1 FILE THẬT TRONG `src/` (trong dự án thật mỗi file dùng `export default` hoặc `export`).
Quy tắc né nhầm:
  - Trong `src/app/` → chỉ để file convention của Next.js (`page`, `loading`, `error`, `not-found`...).
  - Ngoài `src/app/` (`features/`, `components/`, `lib/`, `types/`) → code custom của mình.
  - Ngoại lệ duy nhất ở ngoài `app/` là `src/middleware.ts`.

================================================================================
CẤU TRÚC THƯ MỤC CHUẨN (NEXT.JS APP ROUTER) -> URL: /posts/[slug]
================================================================================
  src/
  ├── app/
  │   └── posts/
  │       └── [slug]/
  │           ├── page.tsx          -> Server Component: fetch dữ liệu trực tiếp (async)
  │           ├── loading.tsx       -> Tự bọc <Suspense fallback={<Loading />}> cho page.tsx
  │           ├── error.tsx         -> BẮT BUỘC "use client"; tự bọc ErrorBoundary cho page.tsx
  │           └── not-found.tsx     -> UI khi page.tsx gọi notFound() từ "next/navigation"
  ├── lib/
  │   └── posts.ts                  -> Data layer (thêm `import "server-only";` ở dòng 1)
  └── types/
      └── post.ts                   -> Type/interface dùng chung

================================================================================
BẢNG SO SÁNH 3 CHẾ ĐỘ CACHING (NEXT.JS `fetch`)
================================================================================
  1. `cache: "force-cache"` (SSG / Static)
     - DÙNG khi: bài viết tĩnh, tài liệu, danh mục ít đổi.
     - Hành vi: fetch 1 lần rồi cache lâu dài (không gọi lại API mỗi request).

  2. `cache: "no-store"` (SSR / Dynamic)
     - DÙNG khi: tồn kho, số dư, giỏ hàng, dashboard realtime.
     - Hành vi: MỖI request đều gọi lại API/DB để lấy dữ liệu mới nhất.
     - LƯU Ý: Từ Next.js 15+, `fetch()` MẶC ĐỊNH là KHÔNG cache (tương đương no-store).

  3. `next: { revalidate: 60 }` (ISR / Time-based Revalidation)
     - DÙNG khi: trang tin tức, bảng xếp hạng, giá sản phẩm cập nhật định kỳ.
     - Hành vi: cache trong 60s; sau 60s request tiếp theo trả bản cũ và làm mới nền.

================================================================================
THỨ TỰ ĐỌC: HIGH -> LOW (TỪ TRÊN XUỐNG)
================================================================================
  [1] NextJsDataFetchingSimulator -> Entry mô phỏng chọn cacheMode & trạng thái boundary
  [2] PostDetailPage         -> page.tsx (Server Component orchestrator)
  [3] PostLoading            -> loading.tsx (Suspense fallback)
  [4] PostError              -> error.tsx (Error Boundary, bắt buộc "use client")
  [5] PostNotFound           -> not-found.tsx (404 UI)
  [6] Data Layer             -> fetchPostByMode -> fetchStaticPost / fetchFreshPost / fetchRevalidatedPost
  [7] Types                  -> CacheMode / SimStatus / FetchedPost
  [8] 3 lỗi phổ biến nhất    -> Comment tham khảo ở cuối file
*/

"use client";

import React, { useEffect, useState } from "react";

// ================================================================================
// [1] ENTRY / MÔ PHỎNG NEXT.JS APP ROUTER
//  - Trong dự án thật bạn KHÔNG viết hàm này — Next.js tự dựng <Suspense>,
//    <ErrorBoundary>, và bắt notFound() quanh page.tsx.
// ================================================================================
export default function NextJsDataFetchingSimulator() {
  const [cacheMode, setCacheMode] = useState<CacheMode>("revalidate");
  const [slug, setSlug] = useState("next-data-fetching");
  const [simStatus, setSimStatus] = useState<SimStatus>("loading");
  const [post, setPost] = useState<FetchedPost | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setSimStatus("loading");
    setError(null);

    fetchPostByMode(slug, cacheMode)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setPost(null);
          setSimStatus("not-found");
          return;
        }
        setPost(data);
        setSimStatus("success");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err : new Error("Lỗi không xác định"));
        setSimStatus("error");
      });

    return () => {
      active = false;
    };
  }, [slug, cacheMode, attempt]);

  return (
    <main>
      <header>
        <div>
          <strong>Cache mode:</strong>{" "}
          {(["force-cache", "no-store", "revalidate"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setSlug("next-data-fetching");
                setCacheMode(mode);
              }}
              disabled={cacheMode === mode}
            >
              {mode}
            </button>
          ))}
        </div>

        <div>
          <strong>Mô phỏng boundary:</strong>{" "}
          <button
            type="button"
            onClick={() => {
              setSlug("next-data-fetching");
              setAttempt((n) => n + 1);
            }}
          >
            Tải lại (thấy loading.tsx)
          </button>
          <button
            type="button"
            onClick={() => {
              setError(new Error("API trả về 500 Internal Server Error"));
              setSimStatus("error");
            }}
          >
            Giả lập lỗi (error.tsx)
          </button>
          <button type="button" onClick={() => setSlug("missing-post")}>
            Giả lập 404 (not-found.tsx)
          </button>
        </div>
      </header>

      <section>
        {simStatus === "loading" && <PostLoading />}

        {simStatus === "error" && error && (
          <PostError error={error} reset={() => setAttempt((n) => n + 1)} />
        )}

        {simStatus === "not-found" && <PostNotFound />}

        {simStatus === "success" && post && <PostDetailPage post={post} />}
      </section>
    </main>
  );
}

// ================================================================================
// [2] src/app/posts/[slug]/page.tsx — SERVER COMPONENT ORCHESTRATOR
//  - Trong Next.js thật:
//      import { notFound } from "next/navigation";
//
//      export default async function PostDetailPage({
//        params,
//      }: {
//        params: Promise<{ slug: string }>;
//      }) {
//        const { slug } = await params;
//        const post = await fetchPostByMode(slug, "revalidate");
//        if (!post) notFound(); // -> tự render [5] not-found.tsx
//        return <article>...</article>;
//      }
//  - Nếu fetchPostByMode() throw Error -> tự rơi vào [4] error.tsx.
//  - Trong lúc đang await -> tự hiện [3] loading.tsx.
// ================================================================================
function PostDetailPage({ post }: { post: FetchedPost }) {
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      <footer>
        <span>Chế độ cache: {post.cacheStrategy}</span> |{" "}
        <span>Lúc fetch: {post.fetchedAt}</span>
      </footer>
    </article>
  );
}

// ================================================================================
// [3] src/app/posts/[slug]/loading.tsx — SUSPENSE FALLBACK
//  - Next.js tự bọc <Suspense fallback={<PostLoading />}> quanh page.tsx.
//  - Chỉ cần return skeleton/loading UI; có thể giữ là Server Component.
// ================================================================================
function PostLoading() {
  return (
    <div role="status" aria-live="polite">
      Đang tải bài viết trên Server (loading.tsx)...
    </div>
  );
}

// ================================================================================
// [4] src/app/posts/[slug]/error.tsx — ERROR BOUNDARY
//  - TRONG FILE THẬT, DÒNG 1 BẮT BUỘC LÀ: "use client";
//  - Nhận `error` và hàm `reset()` để người dùng thử render lại segment bị lỗi.
//  - Lưu ý: error.tsx chỉ bắt lỗi của segment con (`page.tsx`), không bắt lỗi trong
//    `layout.tsx` cùng cấp (muốn bắt lỗi layout cha thì đặt `error.tsx` ở thư mục cha
//    hoặc `global-error.tsx` ở `src/app/`).
// ================================================================================
function PostError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <h2>Đã xảy ra lỗi (error.tsx)</h2>
      <p>{error.message}</p>
      <button type="button" onClick={reset}>
        Thử lại
      </button>
    </div>
  );
}

// ================================================================================
// [5] src/app/posts/[slug]/not-found.tsx — 404 BOUNDARY
//  - Tự động hiển thị khi `page.tsx` gọi `notFound()` từ `"next/navigation"`.
//  - Giữ là Server Component bình thường (không cần `"use client"`).
// ================================================================================
function PostNotFound() {
  return (
    <div>
      <h2>404 — Không tìm thấy bài viết (not-found.tsx)</h2>
      <p>Kiểm tra lại đường dẫn hoặc quay về danh sách bài viết.</p>
    </div>
  );
}

// ================================================================================
// [6] src/lib/posts.ts — DATA LAYER (thêm `import "server-only";` ở dòng 1 trong dự án thật)
// ================================================================================
async function fetchPostByMode(
  slug: string,
  mode: CacheMode,
): Promise<FetchedPost | null> {
  if (slug === "missing-post") return null;

  switch (mode) {
    case "force-cache":
      return fetchStaticPost(slug);
    case "no-store":
      return fetchFreshPost(slug);
    case "revalidate":
      return fetchRevalidatedPost(slug);
  }
}

// [6a] SSG — Cache lâu dài (dữ liệu ít thay đổi)
// Trong Next.js thật:
//   await fetch(`https://api.example.com/posts/${slug}`, { cache: "force-cache" });
async function fetchStaticPost(slug: string): Promise<FetchedPost> {
  await delay(250);
  return {
    title: `[force-cache] ${slug}`,
    body: "Dữ liệu được cache lâu dài (SSG), phù hợp bài viết tĩnh hoặc docs.",
    cacheStrategy: 'cache: "force-cache"',
    fetchedAt: "cached-at-build-time",
  };
}

// [6b] SSR — Luôn gọi mới mỗi request (dữ liệu realtime)
// Trong Next.js thật:
//   await fetch(`https://api.example.com/posts/${slug}`, { cache: "no-store" });
async function fetchFreshPost(slug: string): Promise<FetchedPost> {
  await delay(250);
  return {
    title: `[no-store] ${slug}`,
    body: "Luôn lấy dữ liệu mới mỗi request (SSR), phù hợp tồn kho/giá realtime.",
    cacheStrategy: 'cache: "no-store"',
    fetchedAt: new Date().toISOString(),
  };
}

// [6c] ISR — Cache theo thời gian (revalidate sau 60s)
// Trong Next.js thật:
//   await fetch(`https://api.example.com/posts/${slug}`, { next: { revalidate: 60 } });
async function fetchRevalidatedPost(slug: string): Promise<FetchedPost> {
  await delay(250);
  return {
    title: `[revalidate: 60] ${slug}`,
    body: "Dùng bản cache trong 60 giây, sau đó tự làm mới ngầm ở request kế tiếp (ISR).",
    cacheStrategy: "next: { revalidate: 60 }",
    fetchedAt: new Date().toISOString(),
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ================================================================================
// [7] src/types/post.ts — ĐẶT TYPE NGOÀI `app/`
// ================================================================================
type CacheMode = "force-cache" | "no-store" | "revalidate";

type SimStatus = "loading" | "success" | "error" | "not-found";

type FetchedPost = {
  title: string;
  body: string;
  cacheStrategy: string;
  fetchedAt: string;
};

// ================================================================================
// [8] 3 LỖI PHỔ BIẾN NHẤT KHI FETCH DỮ LIỆU TRONG APP ROUTER
//
//  Lỗi 1 — Quên `"use client"` ở dòng 1 của `error.tsx`:
//    -> Build error! Error Boundary của React bắt buộc chạy ở Client để gọi `reset()`.
//
//  Lỗi 2 — Nhầm mặc định cache giữa Next.js 14 và 15+:
//    -> Next.js 14: `fetch()` mặc định `force-cache`.
//    -> Next.js 15+: `fetch()` mặc định KHÔNG cache (`no-store`).
//    Sửa: Luôn ghi tường minh `cache` hoặc `next: { revalidate }` khi cần cache.
//
//  Lỗi 3 — Fetch tuần tự gây Waterfall trong Server Component:
//    // ❌ Chậm (chờ post xong mới fetch comments):
//    const post = await getPost(slug);
//    const comments = await getComments(slug);
//    // ✅ Nhanh (chạy song song):
//    const [post, comments] = await Promise.all([getPost(slug), getComments(slug)]);
// ================================================================================

export {
  PostDetailPage,
  PostLoading,
  PostError,
  PostNotFound,
  fetchPostByMode,
  fetchStaticPost,
  fetchFreshPost,
  fetchRevalidatedPost,
};
