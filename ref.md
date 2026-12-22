# Quy Chuẩn Tạo File Sample Học Next.js (`apps/web-sample/`)

Quy chuẩn bắt buộc cho mọi file sample mới để học bản chất nhanh, dễ đọc:

1. **Mục tiêu: Bản chất, KHÔNG màu mè**
   - Tập trung đúng cơ chế hoạt động của Next.js / React / Tailwind / TypeScript.
   - Hạn chế style thừa nếu bài không nói về CSS.

2. **Định dạng đầu file (`/* ... */`)**
   - Ghi rõ `PATH:` (file thật trong `src/` tương ứng).
   - Có **cây thư mục mẫu & map ra URL** nếu liên quan đến routing / convention.
   - Ghi rõ quy tắc né nhầm:
     - Trong `src/app/` → chỉ để file convention của Next.js.
     - Ngoài `src/app/` (`components/`, `features/`, `modules/`, `lib/`, `types/`) → code custom của mình.
     - Ngoại lệ duy nhất ở ngoài `app/` là `src/middleware.ts`.

3. **Đánh số luồng từ trên xuống: `[1]`, `[2]`, `[3]`...**
   - KHÔNG dùng tiền tố `BP-`.
   - Mỗi section có `URL:` (nếu là route/layout/template/page).
   - **Giải thích khái niệm mới NGAY PHÍA TRÊN code của section đó** (không đẩy xuống cuối file).

4. **File sample phải sạch, không lỗi đỏ**
   - `import` đặt đúng ở đầu file.
   - Nếu gộp nhiều file Next.js trong 1 sample, tách mỗi file thành 1 `const` component riêng.
   - Cuối file luôn có hàm mô phỏng **`NextJs<Topic>Simulator()`** cho thấy Next.js tự ghép các layer lại ra sao (kèm ghi chú: thực tế không phải tự viết hàm này).

5. **Kiến thức cần ưu tiên làm rõ cho newbie**
   - `export` vs `export default`, `import` theo file (module).
   - Props bắt buộc đúng key (`params`, `searchParams`), optional destructure, 1 level vs 2 level (`[blog]/note/[note]`), nhiều query params (`?tab=edit&page=2`).
   - Lưu ý thực tế (vd: `template.tsx` 95% dự án không cần, chỉ dùng khi cần remount để retrigger animation / reset state).

6. **Project tham chiếu**
   - Danh sách project tham chiếu nằm tại global memory (nếu có): `~/.gemini/memories/blog-references/ref.md`

## Sample Project Structure (chuẩn thực tế)

```text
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
```

---

## Danh sách bài tiếp theo


server-vs-client.tsx — Server Component mặc định vs "use client", khi nào phải tách component, lỗi hay gặp (useState, onClick, window).
data-fetching.tsx — fetch trong Server Component, caching (force-cache vs no-store vs revalidate), loading/error boundary (loading.tsx, error.tsx, not-found.tsx).
link-image-font.tsx — next/link (prefetch), next/image (tối ưu ảnh), next/font (tải font không bị giật layout).
metadata-seo.tsx — metadata tĩnh vs generateMetadata() động cho từng bài blog, OpenGraph.
api-route-and-action.tsx — Route Handler (route.ts) vs Server Action ("use server"), khi nào dùng cái nào (ví dụ form comment / like bài viết).
middleware-auth.tsx — middleware.ts chặn/redirect route (ví dụ trang /admin), đọc cookie/token cơ bản.
