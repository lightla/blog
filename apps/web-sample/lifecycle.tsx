/*
FLOW TỔNG QUAN NEXT.JS (APP ROUTER): 1 request từ lúc user gõ URL -> hiện lên màn hình
Không màu mè style — chỉ tập trung đúng bản chất từng bước từ trên xuống.

LƯU Ý QUAN TRỌNG — NEXT.JS FILE CONVENTIONS (auto-matching theo tên file):
  - app/.../ nghĩa là: BÊN TRONG thư mục app/, sâu bao nhiêu cấp cũng được.
  - Mỗi thư mục con = 1 đoạn URL. File quy ước đặt ở thư mục nào thì áp dụng cho URL đó (và các thư mục con của nó).
  - Next.js KHÔNG tự gọi theo tên function — nó chỉ nhận đúng TÊN FILE + có export default.

  Ví dụ cấu trúc thư mục thực tế & cách Next.js map ra URL:
    src/
    ├── middleware.ts              -> chặn/redirect TRƯỚC mọi URL (nằm ngoài app/)
    ├── components/
    │   └── LikeButton.tsx         -> file thường, Next.js KHÔNG tự gọi (phải tự import)
    └── app/
        ├── layout.tsx             -> bọc TẤT CẢ mọi URL (/, /blog, /blog/abc...)
        ├── page.tsx               -> URL: /
        └── blog/
            ├── layout.tsx         -> bọc thêm riêng cho /blog và mọi con /blog/*
            ├── loading.tsx        -> màn hình chờ cho /blog và /blog/*
            ├── error.tsx          -> bắt lỗi cho /blog và /blog/*
            ├── not-found.tsx      -> trang 404 cho /blog và /blog/*
            ├── page.tsx           -> URL: /blog
            └── [slug]/            -> segment động (slug = "hello", "nextjs"...)
                └── page.tsx       -> URL: /blog/hello  (kế thừa layout/loading/error của blog/)

  (Lưu ý:
    - Next.js CHỈ match file convention bên trong app/ (ngoại lệ duy nhất ở ngoài là src/middleware.ts).
      Muốn chỉ chặn riêng /blog/* thì dùng: export const config = { matcher: ["/blog/:path*"] };
      Bên ngoài app/ KHÔNG có loading.tsx, layout.tsx, error.tsx...
    - QUY TẮC NÉ NHẦM CHO NGƯỜI ĐỌC:
        * Trong app/  -> CHỈ để file convention của Next.js (page, layout, loading, error, not-found, route...).
        * Ngoài app/  -> Toàn bộ code custom (components/, modules/, lib/, types/...). Không bỏ lẫn vào app/.
    - route.ts dùng cho API endpoint, không đặt chung thư mục với page.tsx.
    - Một số file ít dùng hơn: template.tsx, global-error.tsx, default.tsx.)
*/

"use client";

import React, { Suspense, useState } from "react";

// ================================================================================
// [1] middleware.ts — CHẠY ĐẦU TIÊN (Edge / trước khi vào bất kỳ page nào)
//    PATH: apps/web/src/middleware.ts
//  - Nhiệm vụ: kiểm tra cookie/token, redirect, sửa header.
//  - Không query DB nặng ở đây.
// ================================================================================
export function middleware(req: { url: string; hasToken: boolean }) {
  if (req.url.startsWith("/admin") && !req.hasToken) {
    return { action: "redirect", to: "/login" };
  }
  return { action: "next" }; // cho đi tiếp vào Layout -> Page
}

// ================================================================================
// [2] app/layout.tsx — KHUNG DÙNG CHUNG TOÀN SITE (Server Component mặc định)
//    PATH: apps/web/src/app/layout.tsx
//  - Bọc ngoài tất cả mọi route. Khi user chuyển trang con, layout KHÔNG bị remount.
//  - Chỉ chạy 1 lần lúc load trang, là nơi đặt <html>, <body>, header, footer, ThemeProvider.
// ================================================================================
export function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <header>Header chung</header>
        <main>{children}</main>
        <footer>Footer chung</footer>
      </body>
    </html>
  );
}

// ================================================================================
// [2b] app/blog/layout.tsx — KHUNG LỒNG THÊM RIÊNG CHO /blog/*
//    PATH: apps/web/src/app/blog/layout.tsx
//  - KHÔNG ghi đè RootLayout, mà LỒNG BÊN TRONG RootLayout.
//  - Chỉ áp dụng cho /blog và các thư mục con (/blog/hello, /blog/nextjs...).
// ================================================================================
export function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <aside>Sidebar riêng của Blog</aside>
      <section>{children}</section>
    </div>
  );
}

// ================================================================================
// [3] app/blog/loading.tsx — MÀN HÌNH CHỜ TẠM (Next tự bọc <Suspense fallback={<Loading />}>)
//    PATH: apps/web/src/app/blog/loading.tsx
//  - Bạn KHÔNG tự gọi <Loading /> ở đâu cả.
//  - Khi thấy file loading.tsx trong cùng thư mục, Next tự động bọc page.tsx bằng <Suspense>.
//  - Trong lúc page.tsx đang await dữ liệu trên server, Next trả về UI này trước.
// ================================================================================
export function Loading() {
  return <p>Đang tải bài viết...</p>;
}

// ================================================================================
// [4] app/blog/[slug]/page.tsx — TRANG CHÍNH (Server Component mặc định)
//    PATH: apps/web/src/app/blog/[slug]/page.tsx
//  - Có thể async/await trực tiếp để lấy dữ liệu ngay trên Server (KHÔNG cần useEffect).
//  - Code fetch/secret ở đây KHÔNG bị gửi xuống trình duyệt.
// ================================================================================
export async function BlogDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await fakeFetchPost(params.slug);

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>

      {/* Phần nào cần tương tác (click, state) thì tách sang Client Component [6] */}
      <LikeButton initialCount={post.likes} />
    </article>
  );
}

// ================================================================================
// [5] app/blog/error.tsx — BẮT LỖI (BẮT BUỘC có "use client")
//    PATH: apps/web/src/app/blog/error.tsx
//  - Bạn cũng KHÔNG tự gọi <ErrorBoundary /> ở đâu cả.
//  - Khi thấy file error.tsx, Next tự bọc bên ngoài <Suspense>.
//  - Nếu page.tsx throw Error, Next tự render component này thay vì sập cả app.
// ================================================================================
export function ErrorUI({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <p>Có lỗi: {error.message}</p>
      <button type="button" onClick={reset}>
        Thử lại
      </button>
    </div>
  );
}

// ================================================================================
// [6] LikeButton.tsx — PHẦN TƯƠNG TÁC TRÊN BROWSER (phải có "use client")
//    PATH: apps/web/src/components/LikeButton.tsx
//  - Server render HTML tĩnh trước (count = 5).
//  - Xuống trình duyệt, React "hydrate" (gắn sự kiện onClick) để bấm tăng số.
// ================================================================================
function LikeButton({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      Like ({count})
    </button>
  );
}

// Helper giả lập fetch trên server
async function fakeFetchPost(slug: string) {
  return {
    title: `Bài viết: ${slug}`,
    content: "Nội dung được render ngay trên server.",
    likes: 5,
  };
}

// ================================================================================
// [TOÀN CẢNH] BÊN TRONG NEXT.JS TỰ GHÉP CÁC FILE [1]->[6] LẠI NHƯ THẾ NÀY:
//  (Thực tế bạn KHÔNG phải viết hàm này — Next.js tự sinh dựa vào tên file!)
// ================================================================================
export function NextJsInternalFlow() {
  // Bước 1: middleware chạy trước tiên
  const mw = middleware({ url: "/blog/hello", hasToken: true });
  if (mw.action === "redirect") {
    return <p>Redirect sang {mw.to}</p>;
  }

  // Bước 2: Next.js tự lồng ĐẦY ĐỦ từng layer:
  //   middleware -> RootLayout -> Error(root) -> Suspense(root) -> BlogLayout -> Error(blog) -> Suspense(blog) -> Page
  //
  // QUY TẮC <Suspense> & error.tsx (hiểu như `try / catch` lồng nhau):
  //  - KHÔNG chạy tuần tự từ trên xuống, mà theo nguyên tắc "GẦN NHẤT BẮT TRƯỚC":
  //      * Nếu BlogDetailPage đang await/lỗi -> blog/loading.tsx hoặc blog/error.tsx bắt trước
  //      * Nếu BlogLayout đang await/lỗi     -> app/loading.tsx hoặc app/error.tsx (root) bắt
  //      * Nếu blog/ không có loading/error  -> nổi lên root bắt thay
  return (
    <>
      {/* [app/global-error.tsx] Bọc NGOÀI CẢ RootLayout (chỉ dùng khi chính RootLayout bị crash).
          Phải tự render thẻ <html> và <body> riêng, bắt buộc có "use client". */}
      <RootLayout>
        {/* [app/error.tsx] Bắt lỗi nếu BlogLayout hoặc con không có error.tsx riêng bị throw */}
        {/* [app/loading.tsx] Chỉ hiện khi BlogLayout đang await hoặc blog/ chưa có loading.tsx */}
        <Suspense fallback={<p>Đang tải trang (root loading.tsx)...</p>}>
          <BlogLayout>
            {/* [app/blog/template.tsx] (95% dự án KHÔNG cần dùng — chỉ dùng khi muốn REMOUNT mỗi lần đổi trang con):
                vd: retrigger animation fade-in/slide-in, reset sạch state form chung, hoặc chạy lại useEffect log page-view. */}
            {/* [app/blog/error.tsx] Gần BlogDetailPage nhất -> bắt lỗi throw từ Page */}
            {/* [app/blog/loading.tsx] Gần BlogDetailPage nhất -> hiện trước khi Page await */}
            {/* [default.tsx] Chỉ dùng với Parallel Routes (@modal, @sidebar): UI fallback khi slot không khớp URL sau khi F5. */}
            <Suspense fallback={<Loading />}>
            {/* Trong lúc Page đang await, trình duyệt nhận <Loading /> trước */}
            {/* Khi await xong, server stream HTML của BlogDetailPage xuống thay thế */}
            {/* <BlogDetailPage params={{ slug: "hello" }} /> */}
            <article>
              <h1>Bài viết: hello</h1>
              <p>Nội dung được render ngay trên server.</p>
              <LikeButton initialCount={5} />
            </article>
          </Suspense>
        </BlogLayout>
      </Suspense>
      </RootLayout>
    </>
  );
}
