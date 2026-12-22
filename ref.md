# Reference Rules

Đọc quy chuẩn tạo file sample và danh sách project tham chiếu tại global memory:

- `~/.gemini/memories/blog-references/ref.md`


server-vs-client.tsx — Server Component mặc định vs "use client", khi nào phải tách component, lỗi hay gặp (useState, onClick, window).
data-fetching.tsx — fetch trong Server Component, caching (force-cache vs no-store vs revalidate), loading/error boundary (loading.tsx, error.tsx, not-found.tsx).
link-image-font.tsx — next/link (prefetch), next/image (tối ưu ảnh), next/font (tải font không bị giật layout).
metadata-seo.tsx — metadata tĩnh vs generateMetadata() động cho từng bài blog, OpenGraph.
api-route-and-action.tsx — Route Handler (route.ts) vs Server Action ("use server"), khi nào dùng cái nào (ví dụ form comment / like bài viết).
middleware-auth.tsx — middleware.ts chặn/redirect route (ví dụ trang /admin), đọc cookie/token cơ bản.
