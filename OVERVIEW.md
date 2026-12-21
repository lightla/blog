# Project Overview — Personal Blog & Digital Garden

## 1. Mục đích tạo app
- **Mục tiêu chính:** Tự tay xây dựng để **hiểu sâu bản chất Next.js (App Router) + NestJS + Modular Monolith** và cách Backend ↔ Frontend giao tiếp thực tế.
- **Vì sao chọn làm Blog?** Không muốn làm toy app (e-commerce, ERP, CRM mẫu) rồi bỏ xó — làm xong là **có thể dùng thật lâu dài**.
- **Định hướng mở rộng:** Ưu tiên tự học từng bước cho chắc. Thiết kế theo kỷ luật **Modular Monolith** trong Turborepo monorepo để về sau muốn tách service (`auth`, `media`, `notifications`...) lên **Microservices** hay tách thêm frontend riêng vẫn rất thuận tiện.

---

## 2. Thể loại & Nội dung (1 nền tảng, 2 mảng rõ ràng)

Đây là **Personal Blog / Digital Garden** kết hợp cả công việc lẫn sở thích cá nhân — không cần làm 2 blog riêng gây nhân đôi công dựng và bảo trì.

Chỉ cần tách rõ chuyên mục ngay trên thanh điều hướng:
- **`/blog` (Tech):** Ghi chép kỹ thuật — Backend, NestJS, Next.js, Architecture, Database, System Design.
  - Đặc trưng: Markdown/MDX, syntax highlight cho code, Table of Contents, SEO tốt.
- **`/hobbies` (Đời sống & Sở thích):** Truyện tranh (manga), anime, review cảm nhận, sưu tầm hình ảnh.
  - Đặc trưng: hình ảnh đẹp (`next/image`), grid/gallery, rating/status (đang xem / đã hoàn thành / yêu thích).

> **Lợi ích cho việc học:** Hai kiểu nội dung trong cùng 1 hệ thống giúp luyện được cả **text/SEO/rendering** lẫn **media upload/image optimization/multi-layout** trên Next.js + NestJS.

---

## 3. Tư duy UX: Không tách Admin mode / User mode (2 trong 1)

Thay vì dựng hẳn 1 khu `/admin` tách biệt rồi phải chuyển qua chuyển lại mỗi khi muốn sửa bài, app dùng chung **một giao diện duy nhất**, hiển thị nút thao tác theo `role`:

| Đối tượng | Nhìn thấy gì |
|---|---|
| **Khách / User thường** | Giao diện đọc sạch sẽ, chỉ thấy bài `PUBLISHED`. |
| **Admin (`role: ADMIN`)** | Vẫn đúng giao diện đó, nhưng hiện thêm nút trực tiếp:<br>• Trên Header: `[+ New Post]`<br>• Trên thẻ bài / trang chi tiết: `[Edit]`, `[Delete]`, `[Draft ↔ Publish]`<br>• Nhìn thấy cả bài `DRAFT` (có badge phân biệt) |

- **Luồng sửa thực tế:** Đang đọc bài `/posts/[slug]` thấy lỗi chính tả → bấm `[Edit]` ngay tại đó → sửa xong lưu lại → quay thẳng về trang đọc thật.
- **Bảo mật vẫn chặt ở Backend:** Ẩn nút trên UI chỉ là tiện cho mắt; mọi API ghi dữ liệu (`POST`, `PATCH`, `DELETE`) trên NestJS **bắt buộc** kiểm tra JWT + `role === ADMIN`.

---

## 4. App này làm về những gì? (Core Scope)

1. **Nội dung & Đọc:**
   - Trang chủ `/` giới thiệu ngắn, bài nổi bật, lọc theo mảng (`Tech` / `Hobbies`) và `Tags`.
   - Trang chi tiết `/posts/[slug]` với Markdown, code highlight, Table of Contents, reading progress, chuyển bài trước/sau.
   - Khu `/hobbies` hiển thị review truyện/anime và gallery hình ảnh.
   - Tìm kiếm cơ bản, phân trang, Dark / Light mode.
2. **Xác thực & Phân quyền:**
   - 1 hệ Auth duy nhất: **NestJS cấp JWT qua HttpOnly Cookie** (`/login`, `/logout`, `/auth/me`, refresh token).
   - Phân quyền đơn giản theo `role`: `ADMIN` / `USER`.
3. **Soạn thảo trực tiếp (Inline CMS):**
   - Tạo bài mới (`/posts/new`) & sửa bài (`/posts/[slug]/edit`) với Markdown editor + live preview.
   - Hỗ trợ trạng thái `DRAFT` / `PUBLISHED`, chọn loại nội dung (`ARTICLE` / `REVIEW` / `GALLERY`), gắn tags.
   - Upload ảnh bìa & ảnh minh họa.
4. **Kỹ thuật nền tảng để ôn tập:**
   - Monorepo `pnpm` + `Turborepo` với `packages/shared` (Zod schema, types, constants dùng chung BE & FE).
   - NestJS Layered Architecture + ranh giới Modular Monolith rõ ràng (1 Postgres DB).
   - Next.js App Router: Server Component vs Client Component, SSR/ISR, forward cookie, SEO (`generateMetadata`, `sitemap.ts`, `robots.ts`).

---

## 5. Cố tình KHÔNG làm (để khỏi loằng ngoằng)
- ❌ Không tách trang `/admin` dashboard riêng biệt.
- ❌ Không dùng 2 hệ Auth (Passport vs Clerk) hay 2–3 hệ DB (TypeORM + Mongoose + Drizzle).
- ❌ Không nhồi sớm các công cụ nặng không phục vụ việc học lõi (Storybook, Crowdin, i18n 7 ngôn ngữ, Sentry, Arcjet, PostHog...).
- ❌ Không tự tách Microservices ngay từ ngày 1 — chỉ giữ boundary sạch để muốn tách lúc nào cũng được.

---

## 6. Tài liệu đi kèm trong repo
- [Arch.md](./Arch.md) — Cấu trúc thư mục (4 view từ toàn cảnh → chi tiết), ranh giới Modular Monolith & lộ trình tự học.
- [design.md](./design.md) — Wireframe giao diện & mapping sang `apps/web/src/`.
