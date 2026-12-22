/*
PATH: apps/web-sample/app-routing.tsx
CHỦ ĐỀ: App Router — page.tsx, layout.tsx, template.tsx, dynamic [slug], route group (blog)
MỖI `const` BÊN DƯỚI ĐẠI DIỆN CHO 1 FILE THẬT TRONG `src/app/` (trong dự án thật mỗi file sẽ dùng `export default`).

CÂY THƯ MỤC & URL TƯƠNG ỨNG:
  src/app/
  ├── layout.tsx                        -> bọc TẤT CẢ URL
  ├── (blog)/                           -> ROUTE GROUP: dấu () KHÔNG xuất hiện trên URL!
  │   ├── layout.tsx                    -> bọc riêng cho các trang trong (blog)
  │   ├── template.tsx                  -> remount lại mỗi lần chuyển trang con
  │   ├── page.tsx                      -> URL: /   (KHÔNG phải /(blog)!)
  │   └── posts/
  │       ├── page.tsx                  -> URL: /posts
  │       └── [slug]/
  │           └── page.tsx              -> URL: /posts/hello-nextjs?tab=comments
  └── (admin)/
      ├── layout.tsx                    -> layout khác hẳn (vd: có sidebar admin)
      └── dashboard/
          └── page.tsx                  -> URL: /dashboard (KHÔNG phải /(admin)/dashboard!)

QUY TẮC NHỚ NHANH:
  - `(tên)`    = Route Group   -> gom nhóm code / tách layout riêng, KHÔNG tạo đoạn URL.
  - `[tên]`    = Dynamic Route -> tên trong [] chính là TÊN KEY của `params`.
                 Bao nhiêu folder [] trên đường dẫn thì `params` có đủ bấy nhiêu key!
  - `[...slug]` = Catch-all    -> bắt nhiều đoạn (/a/b/c -> params.slug = ["a", "b", "c"]).

SO SÁNH NHANH FOLDER THẬT -> URL & PARAMS:
  src/app/(blog)/posts/[slug]/page.tsx    + URL /posts/hello            -> params: { slug: "hello" }       (bỏ (blog))
  src/app/[blog]/note/[note]/page.tsx     + URL /bai-1/note/ghi-chu-1   -> params: { blog: "bai-1", note: "ghi-chu-1" }
  src/app/docs/[...slug]/page.tsx         + URL /docs/a/b/c             -> params: { slug: ["a", "b", "c"] }
  (Lưu ý: không đặt trùng tên kiểu [slug]/[slug] trên cùng 1 đường dẫn vì sẽ ghi đè key trong params.)
*/

import React from "react";

// ================================================================================
// [1] src/app/layout.tsx — ROOT LAYOUT
//  - URL: mọi URL (/, /posts, /posts/hello-nextjs, /dashboard...)
//  - Nhận props: `{ children }` (chính là layer bên trong nó).
//  - Giữ nguyên state khi chuyển trang.
// ================================================================================
const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="vi">
      <body>
        <header>Header chung toàn site</header>
        {children}
      </body>
    </html>
  );
};

// ================================================================================
// [2] src/app/(blog)/layout.tsx — LAYOUT RIÊNG CỦA NHÓM (blog)
//  - URL: /, /posts, /posts/* (KHÔNG có /(blog) trên URL)
//  - Dấu `()` không lên URL, nhưng các trang trong (blog) đều được bọc bởi layout này.
//  - Không ảnh hưởng tới (admin)/dashboard.
// ================================================================================
const BlogGroupLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <nav>Menu riêng của khu Blog</nav>
      <main>{children}</main>
    </div>
  );
};

// ================================================================================
// [3] src/app/(blog)/template.tsx — TEMPLATE (remount mỗi lần chuyển trang)
//  - URL: /, /posts, /posts/* (KHÔNG có /(blog) trên URL)
//  - Lý do DUY NHẤT dùng ở đây: retrigger animation fade-in mỗi khi user click
//    từ /posts/bai-1 -> /posts/bai-2 (nếu để trong layout.tsx thì animation chỉ chạy 1 lần đầu).
//  - Nhận props giống hệt layout: `{ children }`.
// ================================================================================
const BlogTemplate = ({
  children,
  animationClass = "animate-fade-in",
}: {
  children: React.ReactNode;
  animationClass?: string;
}) => {
  return <div className={animationClass}>{children}</div>;
};

// ================================================================================
// [4] src/app/(blog)/posts/[slug]/page.tsx — TRANG ĐỘNG
//  - URL: /posts/hello-nextjs?tab=comments (KHÔNG có /(blog) trên URL)
//
//  1) Next.js luôn truyền vào page.tsx 1 object `props` gồm 2 key:
//     - params       = các đoạn động [...] trên ĐƯỜNG DẪN (có bao nhiêu [] thì có bấy nhiêu key):
//         * 1 level: (blog)/posts/[slug]/page.tsx   + /posts/hello
//                    -> params = { slug: "hello" }
//         * 2 level: [blog]/note/[note]/page.tsx    + /hello/note/ghi-chu-1
//                    -> params = { blog: "hello", note: "ghi-chu-1" }
//         * Không có [] -> params = {}
//     - searchParams = các cặp key=value SAU DẤU ? trên URL:
//         * ?tab=comments              -> searchParams = { tab: "comments" }
//         * ?tab=edit&page=2           -> searchParams = { tab: "edit", page: "2" }
//         * Không có ?                 -> searchParams = {}
//
//  2) KHÔNG BẮT BUỘC phải nhận cả 2! Dùng cái nào thì lấy cái đó:
//     - Không cần gì:        () => ...
//     - Chỉ cần params:      ({ params }) => ...
//     - Chỉ cần query:       ({ searchParams }) => ...
//     - Cần cả 2 (như dưới): ({ params, searchParams }) => ...
//
//  3) Next.js 15+: `params` và `searchParams` là Promise nên trong code thật phải `await params`.
// ================================================================================
type PostPageProps = {
  params: { slug: string };
  searchParams: { tab?: string };
};

const PostDetailPage = ({ params, searchParams }: PostPageProps) => {
  return (
    <article>
      <h1>Slug bài viết: {params.slug}</h1>
      <p>Tab đang mở: {searchParams.tab ?? "content"}</p>
    </article>
  );
};

// ================================================================================
// [4b] src/app/[blog]/note/[note]/page.tsx — VÍ DỤ 2 DYNAMIC SEGMENT + NHIỀU QUERY PARAMS
//  - URL: /hello-nextjs/note/ghi-chu-1?tab=edit&page=2
//  - params:       { blog: "hello-nextjs", note: "ghi-chu-1" }  (2 folder [blog] và [note])
//  - searchParams: { tab: "edit", page: "2" }                   (2 query ?tab=...&page=...)
// ================================================================================
type BlogNotePageProps = {
  params: { blog: string; note: string };
  searchParams: { tab?: string; page?: string };
};

const BlogNotePage = ({ params, searchParams }: BlogNotePageProps) => {
  return (
    <article>
      <h1>Blog: {params.blog}</h1>
      <p>Note: {params.note}</p>
      <p>Tab: {searchParams.tab ?? "view"}</p>
      <p>Page: {searchParams.page ?? "1"}</p>
    </article>
  );
};

// ================================================================================
// [5] MÔ PHỎNG BÊN TRONG NEXT.JS GHÉP CÁC FILE [1]->[4b] LẠI
//  (Thực tế bạn KHÔNG phải viết hàm này — Next.js tự sinh dựa vào tên file!)
// ================================================================================
export default function NextJsRoutingSimulator() {
  const simulatedUrl = {
    params: { slug: "hello-nextjs" },
    searchParams: { tab: "comments" },
  };

  return (
    <RootLayout>
      <BlogGroupLayout>
        <BlogTemplate>
          <PostDetailPage
            params={simulatedUrl.params}
            searchParams={simulatedUrl.searchParams}
          />
          <BlogNotePage
            params={{ blog: "hello-nextjs", note: "ghi-chu-1" }}
            searchParams={{ tab: "edit", page: "2" }}
          />
        </BlogTemplate>
      </BlogGroupLayout>
    </RootLayout>
  );
}

export { RootLayout, BlogGroupLayout, BlogTemplate, PostDetailPage, BlogNotePage };
