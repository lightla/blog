/*
PATH: apps/web-sample/server-vs-client.tsx
CHỦ ĐỀ: Server Component vs Client Component — Convention chuẩn chống loạn & Quy tắc chọn đúng

MỖI `function` BÊN DƯỚI ĐẠI DIỆN CHO 1 FILE THẬT TRONG `src/` (trong dự án thật mỗi file dùng `export default` hoặc `export`).

================================================================================
CONVENTION CHUẨN CHỐNG LOẠN (REAL-WORLD NEXT.JS APP ROUTER)
================================================================================
  src/
  ├── app/                          -> CHỈ chứa file routing của Next.js:
  │   └── posts/                       `page.tsx`, `layout.tsx`, `loading.tsx`,
  │       └── [slug]/                  `error.tsx`, `not-found.tsx`, `route.ts`
  │           └── page.tsx          -> Server Component orchestrator (0KB JS)
  ├── components/                   -> CHUẨN THỰC TẾ: gom theo feature/domain (KHÔNG tách cứng server/client)
  │   └── posts/                       (Dự án lớn có thể dùng `src/features/posts/components/`)
  │       ├── PostSummary.tsx       -> Server Component (mặc định, có thể kèm `import "server-only"`)
  │       ├── LikeButton.tsx        -> Client Component (dòng 1: "use client")
  │       ├── ClientModal.tsx       -> Client Component (nhận Server Component qua `children`)
  │       └── WindowWidthBadge.tsx  -> Client Component (đọc `window` trong `useEffect`)
  ├── types/                        -> Type/interface dùng chung (KHÔNG đặt `types.ts` trong `app/`)
  └── lib/                          -> Helper, DB client, API wrapper (KHÔNG đặt `utils.ts`/`constants.ts` trong `app/`)

================================================================================
CẤU TRÚC DỰ ÁN SAMPLE
================================================================================
  src/
  ├── app/                          # CHỈ file routing của Next.js (page, layout, loading, error, route)
  ├── features/
  │   └── <domain>/
  │       ├── components/           # Gom theo tính năng; KHÔNG tách server/ vs client/, KHÔNG dùng _components/ hay .client.tsx
  │       ├── types.ts              # KHÔNG đặt types.ts trong app/
  │       └── queries.ts            # Logic đọc dữ liệu trên server
  ├── components/                   # Shared UI dùng chung (layout/, ui/, breadcrumbs.tsx, pagination.tsx...)
  ├── lib/                          # DB client, env, helper dùng chung
  └── client/                       # Tầng gọi API phía client (không phải tách server/client component)

  Lưu ý:
  - Không cần nest sâu `A/A.tsx`, `A/B/B.tsx` để thể hiện parent–child.
  - Quan hệ parent–child được thể hiện qua `import` trong code; chỉ cần nhớ 1 ranh giới:
    Server import Client OK, Client import Server sẽ kéo Server thành Client (trừ khi truyền qua `children`).

TẠI SAO KHÔNG TÁCH CỨNG `components/server/` vs `components/client/`?
  - Tách theo runtime làm phá vỡ tính gắn kết theo feature (feature cohesion):
    mỗi lần sửa tính năng `posts` bạn phải nhảy qua nhảy lại giữa 2 thư mục khác nhau.
  - Component nào có `"use client"` thì chỉ cần nhìn dòng 1 hoặc dùng `import "server-only"` ở file Server.

LỰA CHỌN THAY THẾ (TÙY TEAM — KHÔNG PHẢI LUẬT MẶC ĐỊNH):
  - `components/server/` & `components/client/`:
      * Ưu: nhìn tên thư mục biết ngay runtime.
      * Nhược: tách rời các file cùng 1 feature, khó mở rộng khi dự án lớn.
  - Hậu tố `.client.tsx` (vd: `LikeButton.client.tsx`):
      * Ưu: vẫn gom chung theo feature, lại dễ nhận diện file client ngay ở tên file.
      * Nhược: tên file dài hơn chút và cần cả team tuân thủ thống nhất.

NGUYÊN TẮC CẤM:
  - KHÔNG viết `types.ts`, `utils.ts`, `constants.ts` bên trong `app/`.
  - KHÔNG biến cả thư mục `components/` thành `"use client"`.
  - KHÔNG tạo `client/components/` rời rạc ở thư mục root.
  - Thêm `import "server-only";` ở đầu file Server nhạy cảm để compiler tự chặn nếu bị import nhầm vào Client.

================================================================================
KHI NÀO DÙNG / KHÔNG DÙNG / NÊN DÙNG
================================================================================
  1. Server Component (MẶC ĐỊNH trong App Router):
     - DÙNG khi: fetch DB/API nội bộ, render tĩnh/SSR, giữ secret key/env, tối ưu SEO, giảm JS gửi xuống browser.
     - KHÔNG DÙNG khi: cần React hook (`useState`, `useEffect`...), event handler (`onClick`...), hoặc browser API (`window`...).

  2. Client Component (`"use client"` ở dòng 1):
     - CHỈ DÙNG ở leaf component thật sự cần tương tác (`useState`, `useEffect`, `onClick`, `window`).
     - KHÔNG gắn `"use client"` lên đầu `page.tsx` hoặc `layout.tsx` chỉ vì bên trong có 1 nút cần bấm.

  3. Pattern `children` (Composition):
     - NÊN DÙNG khi một Client wrapper (Modal, Accordion, Drawer, Tabs) cần bọc nội dung render từ Server Component.
     - Truyền `<ServerContent />` qua props `children` từ Server page để nó KHÔNG bị kéo thành Client Component.
*/

"use client";

import React, { useEffect, useState } from "react";

// ================================================================================
// [1] ENTRY / MÔ PHỎNG NEXT.JS — ROUTE -> PAGE -> COMPONENTS -> DATA -> TYPE
//  - Đọc từ trên xuống theo đúng luồng gọi (high calls low):
//    NextJsServerClientSimulator -> PostPageServer -> PostSummary / LikeButton
//                                -> ClientModal / WindowWidthBadge
//                                -> fakeGetPostFromDb -> PostData
//  - Trong dự án thật bạn KHÔNG viết hàm simulator này — Next.js tự render
//    Server Component `PostPageServer` (async) và gọi thẳng `await fakeGetPostFromDb(slug)`.
// ================================================================================
export default function NextJsServerClientSimulator() {
  const [post, setPost] = useState<PostData | null>(null);

  useEffect(() => {
    fakeGetPostFromDb("server-vs-client").then(setPost);
  }, []);

  if (!post) {
    return <p>Đang tải bài viết...</p>;
  }

  return (
    <main>
      <PostPageServer post={post} />

      {/* Pattern children: Server Component <PostSummary /> được bọc bởi Client wrapper */}
      <ClientModal title="Mở tóm tắt (Client wrapper)">
        <PostSummary title={post.title} />
      </ClientModal>

      <WindowWidthBadge />
    </main>
  );
}

// ================================================================================
// [2] src/app/posts/[slug]/page.tsx — SERVER COMPONENT ORCHESTRATOR (0KB JS)
//  - URL: /posts/server-vs-client
//  - Mặc định là Server Component (KHÔNG ghi "use client").
//  - Vai trò: điều phối lấy dữ liệu trên Server và lắp ghép Server/Client components.
//  - Đẩy `"use client"` xuống leaf component (<LikeButton />) thay vì gắn lên cả page.
//  - Trong dự án thật:
//      async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
//        const { slug } = await params;
//        const post = await fakeGetPostFromDb(slug);
//        return ...;
//      }
// ================================================================================
function PostPageServer({ post }: { post: PostData }) {
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>

      {/* Server Component hiển thị nội dung tĩnh (0KB JS) */}
      <PostSummary title={post.title} />

      {/* Leaf Client Component: CHỈ tách đúng phần nút có tương tác */}
      <LikeButton initialCount={post.initialLikes} />
    </article>
  );
}

// ================================================================================
// [3] src/components/posts/PostSummary.tsx — SERVER COMPONENT
//  - Trong file thật, có thể thêm dòng 1:
//      import "server-only";
//    để compiler tự chặn nếu có Client Component nào lỡ `import PostSummary`.
//  - Không dùng hook/event/browser API -> không tốn byte JS nào trên client.
// ================================================================================
function PostSummary({ title }: { title: string }) {
  return (
    <aside>
      <strong>Tóm tắt (Server Component):</strong> {title} — render trên server, 0KB JS.
    </aside>
  );
}

// ================================================================================
// [4] src/components/posts/LikeButton.tsx — LEAF CLIENT COMPONENT
//  - Trong file thật, dòng 1 PHẢI là: "use client";
//  - Dùng `useState` và `onClick` -> bắt buộc là Client Component.
//  - Props từ Server -> Client PHẢI serialize được (number, string, boolean, plain object/array).
//    KHÔNG truyền trực tiếp function hoặc class instance từ Server sang Client.
// ================================================================================
function LikeButton({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);

  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      Thích ({count})
    </button>
  );
}

// ================================================================================
// [5] src/components/posts/ClientModal.tsx — PATTERN `children`
//  - Trong file thật, dòng 1 PHẢI là: "use client"; -> bản thân ClientModal LUÔN là Client.
//  - NÊN DÙNG cho Modal, Accordion, Drawer, Tabs cần bọc nội dung render từ Server.
//  - QUY TẮC CỐT LÕI: "Ai `import` / gọi thì mới tính side effect lên nó" (KHÔNG tính theo bọc JSX):
//      * SAI  — ClientModal.tsx tự `import PostSummary`:
//               page.tsx (Server) -> ClientModal (Client) -> PostSummary (BỊ KÉO THÀNH CLIENT!)
//      * ĐÚNG — page.tsx (Server) truyền <PostSummary /> qua `children`:
//               page.tsx (Server) -> ClientModal (Client)      [luôn là Client]
//               page.tsx (Server) -> PostSummary (Server)      [giữ nguyên Server, 0KB JS]
//      * LƯU Ý — Nếu <ClientModal><PostSummary /></ClientModal> được viết trong 1 file
//               `"use client"` khác (vd: OtherClient.tsx), thì `PostSummary` vẫn bị kéo
//               thành Client vì file gọi/import nó là Client.
// ================================================================================
function ClientModal({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen((prev) => !prev)}>
        {open ? "Đóng hộp thoại" : title}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

// ================================================================================
// [6] src/components/posts/WindowWidthBadge.tsx — ĐỌC `window` AN TOÀN
//  - Trong file thật, dòng 1 PHẢI là: "use client";
//  - Kể cả Client Component, Next.js vẫn pre-render HTML lần đầu trên Server
//    -> lúc đó chưa có `window` / `document` / `localStorage`.
//  - Cách đúng: khởi tạo state an toàn (`null`), chỉ đọc `window` trong `useEffect`.
// ================================================================================
function WindowWidthBadge() {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    setWidth(window.innerWidth);
  }, []);

  return <p>Độ rộng màn hình: {width === null ? "Đang đo..." : `${width}px`}</p>;
}

// ================================================================================
// [7] src/lib/posts.ts — DATA LAYER ĐẶT NGOÀI `app/`
//  - Trong file thật: có thể đặt `import "server-only";` ở dòng 1
//    để TypeScript/Next.js báo lỗi ngay nếu Client Component lỡ import file này.
// ================================================================================
async function fakeGetPostFromDb(slug: string): Promise<PostData> {
  return {
    title: `Bài viết: ${slug}`,
    content: "Nội dung này được render sẵn trên Server, 0KB JS gửi xuống browser.",
    initialLikes: 12,
  };
}

// ================================================================================
// [8] src/types/post.ts — ĐẶT TYPE NGOÀI `app/`
//  - Không nhét `types.ts` vào bên trong `src/app/`.
// ================================================================================
type PostData = {
  title: string;
  content: string;
  initialLikes: number;
};

// ================================================================================
// [9] 3 LỖI PHỔ BIẾN NHẤT & CÁCH SỬA (Minh họa bằng comment để file luôn compile sạch)
//
//  Lỗi 1 — Dùng `useState` trong Server Component (quên "use client"):
//    export default function Page() {
//      const [count, setCount] = useState(0); // ❌ Build error!
//    }
//    Vì sao: Server Component không chạy state/lifecycle trên trình duyệt.
//    Sửa: Tách phần cần state sang `components/posts/*.tsx` có `"use client"` ở dòng 1.
//
//  Lỗi 2 — Gắn `onClick` trong Server Component:
//    export default function Page() {
//      return <button onClick={() => alert("Hi")}>Bấm</button>; // ❌ Build error!
//    }
//    Vì sao: Function event handler không thể serialize gửi từ Server xuống Client.
//    Sửa: Đưa nút bấm vào leaf Client Component (như [4] `LikeButton.tsx`).
//
//  Lỗi 3 — Đọc `window` trực tiếp trong thân component (kể cả đã có "use client"):
//    "use client";
//    export function BadBadge() {
//      return <p>{window.innerWidth}</p>; // ❌ ReferenceError: window is not defined
//    }
//    Vì sao: Lần pre-render đầu vẫn chạy trên Server nơi không tồn tại `window`.
//    Sửa: Đưa việc đọc `window` vào `useEffect` (như [6] `WindowWidthBadge.tsx`).
// ================================================================================

export {
  PostPageServer,
  PostSummary,
  LikeButton,
  ClientModal,
  WindowWidthBadge,
  fakeGetPostFromDb,
};
