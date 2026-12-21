# Task Checklist — Personal Blog & Digital Garden

## 🎯 Mục Tiêu (Goal & Scope)
Tự tay xây dựng từng bước để hiểu sâu **Next.js (App Router) + NestJS + Modular Monolith** trên 1 sản phẩm dùng được thật:
- **1 nền tảng, 2 mảng:** `/blog` (Tech) & `/hobbies` (Manga, Anime, review, gallery).
- **2 trong 1 (Inline Admin):** Không tách `/admin`; đăng nhập `role: ADMIN` thì hiện nút `[+ New Post]`, `[Edit]`, `[Delete]`, `[Draft ↔ Publish]` trực tiếp trên giao diện đọc.
- **Hướng triển khai đã chốt:** Làm **FE với mock data** trước (`apps/web`) → định nghĩa contract (`packages/shared`) → làm **BE NestJS** (`apps/api`) → nối FE ↔ BE thật.

---

## 📍 Trạng Thái Hiện Tại (Current Progress & Checkpoint)
- **Đã xong:**
  - [x] Dọn sạch boilerplate cũ, chốt [Arch.md](../../Arch.md), [OVERVIEW.md](../../OVERVIEW.md), [design.md](../../design.md), [decisions.md](../../decisions.md).
  - [x] Bộ khung monorepo `pnpm` + `turbo.json` + `docker-compose.yml` (Postgres 16) + `.gitignore`.
  - [x] Skeleton thư mục `apps/api`, `apps/web`, `packages/shared`.
  - [x] Cài xong **Next.js 15 + Tailwind CSS v4 + shadcn/ui** trong `apps/web/` (`check-types` & `build` PASS).
  - [x] **Phase 1 — FE Layout & Theme** (`ThemeProvider`, `ThemeToggle`, `SiteHeader`, `SiteFooter`, `(public)/layout.tsx`, anti-flash theme script trong `app/layout.tsx`).
  - [x] **Phase 2 — FE Mock Data & Các Trang Đọc** (6 bài mẫu gồm 1 `DRAFT`, `PostContent` React renderer không dùng `dangerouslySetInnerHTML`, `TableOfContents`, `ReadingProgress`, `PostPrevNext`, `TagFilter`, `FeaturedPost`, `PostGrid`, `Pagination`, `/`, `/blog`, `/hobbies`, `/posts/[slug]` kèm `loading.tsx` & `not-found.tsx`).
- **Đang chờ bắt đầu:** **Phase 3 — FE Mock Auth & Inline Admin**.

---

## 📝 Danh Sách Hạng Mục (Step-by-Step)

### Phase 1 — FE Layout & Theme (`apps/web`)
> Mục tiêu học: phân biệt **Server Component vs Client Component**, quy ước `layout.tsx`, đặt tên rõ ngữ cảnh (`SiteHeader` / `SiteFooter`).

- [x] Tạo `src/components/layout/ThemeProvider.tsx` (`"use client"`, lưu theme vào `localStorage`, toggle class `dark` trên `<html>`).
- [x] Tạo `src/components/layout/ThemeToggle.tsx` (`"use client"`, nút `[◐]` đổi Light / Dark).
- [x] Tạo `src/components/layout/SiteHeader.tsx` (sticky header: logo `Sang.dev`, links `Blog` / `Hobbies`, chỗ sẵn cho nút `[+ New Post]` & `Login`, gắn `ThemeToggle`).
- [x] Tạo `src/components/layout/SiteFooter.tsx` (`© 2026 Sang.dev`, RSS, GitHub).
- [x] Tạo `src/app/(public)/layout.tsx` (`PublicLayout` bọc `SiteHeader`, `<main>{children}</main>`, `SiteFooter`).
- [x] Gắn `ThemeProvider` vào `src/app/layout.tsx` (thêm `suppressHydrationWarning` vào `<html>`).
- [x] **Check:** `pnpm --filter @repo/web check-types && pnpm --filter @repo/web build` PASS (sẵn sàng mở `pnpm --filter @repo/web dev` để bấm test Dark/Light trên trình duyệt).

---

### Phase 2 — FE Mock Data & Các Trang Đọc (`apps/web`)
> Mục tiêu học: **App Router**, dynamic route `[slug]`, `loading.tsx` / `not-found.tsx`, `searchParams`, **Server Component** đọc dữ liệu bất đồng bộ.

- [x] Tạo `src/features/posts/types.ts` (`Post`, `PostStatus`: `'DRAFT' | 'PUBLISHED'`, `ContentType`: `'ARTICLE' | 'REVIEW' | 'GALLERY'`, `TocItem`).
- [x] Tạo `src/features/posts/mock.ts` (5–6 bài mẫu: 3 bài Tech có `##` heading + code block, 2 review manga/anime, 1 gallery ảnh).
- [x] Tạo `src/features/posts/api.ts` (các hàm async mock: `getPosts`, `getPostBySlug`, `getAllTags`, `getAdjacentPosts`, `extractToc`).
- [x] Tạo `src/features/posts/index.ts` (export public API của feature `posts`).
- [x] Tạo `src/components/ui/pagination.tsx` (dùng chung, không dính nghiệp vụ post).
- [x] Dựng **Trang chủ `/` (`src/app/(public)/page.tsx`)** theo [design.md](../../design.md):
  - [x] `Hero` gọn (viết thẳng trong `page.tsx` hoặc tách nếu dài).
  - [x] `src/features/posts/components/TagFilter.tsx` (lọc theo URL query `?tag=...`).
  - [x] `src/features/posts/components/FeaturedPost.tsx`.
  - [x] `src/features/posts/components/PostCard.tsx` + `PostGrid.tsx` (lưới 2 cột responsive).
  - [x] Gắn `Pagination`.
- [x] Dựng **`src/app/(public)/blog/page.tsx`** (lọc `contentType === 'ARTICLE'`).
- [x] Dựng **`src/app/(public)/hobbies/page.tsx`** (lọc `REVIEW` / `GALLERY`, layout thiên về hình ảnh).
- [x] Dựng **Trang đọc bài `src/app/(public)/posts/[slug]/page.tsx`**:
  - [x] `src/features/posts/components/ReadingProgress.tsx` (`"use client"`).
  - [x] `src/features/posts/components/PostContent.tsx` (render Markdown + code block có `id` cho heading).
  - [x] `src/features/posts/components/TableOfContents.tsx` (`"use client"`, sticky bên phải trên desktop).
  - [x] `src/features/posts/components/PostPrevNext.tsx`.
  - [x] Thêm `loading.tsx` và `not-found.tsx` cùng thư mục `[slug]/`.
- [x] **Check:** `pnpm --filter @repo/web check-types && pnpm --filter @repo/web build` → PASS 0 errors.

---

### Phase 3 — FE Mock Auth & Inline Admin (`apps/web`)
> Mục tiêu học: **Client state/context**, **conditional UI theo role**, **Form + Live Preview**, tái sử dụng component `PostEditor`.

- [ ] Tạo `src/features/auth/types.ts` (`AuthUser`, `UserRole`: `'ADMIN' | 'USER'`).
- [ ] Tạo `src/features/auth/context.tsx` (`"use client"`, `AuthProvider` mock qua `localStorage`: `login`, `logout`, `loginAsAdmin`).
- [ ] Tạo `src/features/auth/components/LoginForm.tsx` + `src/app/(auth)/login/page.tsx`.
- [ ] Tạo `src/features/auth/index.ts` và bọc `AuthProvider` ở `src/app/layout.tsx`.
- [ ] Cập nhật `SiteHeader.tsx`: hiện nút `[+ New Post]` & badge `ADMIN` khi đăng nhập quyền admin.
- [ ] Tạo `src/features/posts/components/InlinePostActions.tsx` (`"use client"`): hiện `[Edit]`, `[Draft ↔ Publish]`, `[Delete]` ngay trên bài khi `role === 'ADMIN'`.
- [ ] Tạo `src/features/posts/components/PostEditor.tsx` (`"use client"`, split 2 cột: form bên trái + live preview bên phải).
- [ ] Tạo `src/app/(public)/posts/new/page.tsx` và `src/app/(public)/posts/[slug]/edit/page.tsx` dùng chung `PostEditor`.
- [ ] **Check:** Đăng nhập mock `ADMIN` → thấy `[+ New Post]`, thấy bài `DRAFT`, sửa bài từ `/posts/[slug]` sang `/edit` rồi quay lại xem bình thường.

---

### Phase 4 — Shared Contract (`packages/shared`)
> Mục tiêu học: Giá trị thật của **Monorepo** — định nghĩa schema/type 1 lần, cả BE và FE dùng chung.

- [ ] Cài `zod` trong `packages/shared`.
- [ ] Tạo `packages/shared/src/constants/roles.ts` (`UserRole`, `ContentType`, `PostStatus`).
- [ ] Tạo `packages/shared/src/types/pagination.types.ts` & `post.types.ts`.
- [ ] Tạo `packages/shared/src/schemas/auth.schema.ts` & `post.schema.ts` (`createPostSchema`, `updatePostSchema`, `queryPostSchema`).
- [ ] Re-export tất cả qua `packages/shared/src/index.ts`.
- [ ] Build thử `pnpm --filter @repo/shared build` và import dùng lại ở `apps/web`.

---

### Phase 5 — BE NestJS + Postgres (`apps/api`)
> Mục tiêu học: **Layered Architecture + kỷ luật Modular Monolith**, **JWT HttpOnly Cookie**, **Database Ownership theo module**.

- [ ] Khởi tạo NestJS trong `apps/api` (cấu hình `tsconfig.json` extends `@repo/typescript-config/base.json`, ghim `typescript@^5.9.3` nếu cần).
- [ ] Chạy Postgres: `docker compose up -d`.
- [ ] Chọn **1 ORM duy nhất** (Prisma hoặc TypeORM), cấu hình trong `src/database/` + `src/config/`.
- [ ] Tạo `src/common/` (exception filter, validation pipe/Zod pipe, decorator `@CurrentUser()`, `@Roles()`).
- [ ] Module `users/`: entity/table `users`, chỉ expose `UsersService` qua `index.ts`.
- [ ] Module `auth/`: hash password (bcrypt/argon2), `POST /auth/login` (set Access/Refresh Token qua **HttpOnly Cookie**), `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`, `JwtAuthGuard`, `RolesGuard`.
- [ ] Module `posts/`: `posts.controller.ts` → `posts.service.ts` → `posts.repository.ts` (KHÔNG join trực tiếp bảng nội bộ của `users`).
  - [ ] `GET /posts` (filter `type`, `tag`, `status`, pagination), `GET /posts/:slug`.
  - [ ] `POST /posts`, `PATCH /posts/:id`, `DELETE /posts/:id` (chỉ `role === ADMIN`).
- [ ] Module `media/`: upload ảnh bìa & ảnh gallery (local trước, sau đổi S3/R2).
- [ ] **Check:** Test toàn bộ API qua Swagger / curl / Postman (chưa login gọi `POST /posts` phải trả `401`, user thường trả `403`).

---

### Phase 6 — Nối FE ↔ BE Thật & Hoàn Thiện
> Mục tiêu học: **phần khoai nhất của Next + Nest** — cookie giữa Browser / Server Component / Nest API, caching & SEO.

- [ ] Tạo `apps/web/src/lib/http.ts` (wrapper `fetch`: `baseURL`, client `credentials: 'include'`, Server Component tự forward header `Cookie` qua `cookies()` từ `next/headers`).
- [ ] Thay logic mock trong `apps/web/src/features/posts/api.ts` và `auth/` bằng lời gọi `http.ts` tới `apps/api`.
- [ ] Thử và hiểu rõ **SSR (`cache: 'no-store'`)** vs **ISR (`next: { revalidate: 60 }`)** trên `/` và `/posts/[slug]`.
- [ ] Bảo vệ route `/posts/new` & `/posts/[slug]/edit` khi chưa đăng nhập `ADMIN`.
- [ ] Thêm `generateMetadata`, `src/app/sitemap.ts`, `src/app/robots.ts`.
- [ ] Viết vài unit test cơ bản cho `posts.service.ts` và 1–2 e2e test luồng auth/post.
- [ ] Tạo `Dockerfile` tối giản cho `apps/api` và `apps/web`.

---

## ⏭️ Bước Tiếp Theo (Next Steps)
Bắt đầu **Phase 3 — FE Mock Auth & Inline Admin**: tạo `features/auth/`, `LoginForm.tsx`, `app/(auth)/login/page.tsx`, `InlinePostActions.tsx`, `PostEditor.tsx`, `posts/new/page.tsx`, `posts/[slug]/edit/page.tsx` và gắn nút `[+ New Post]` / `Login` vào `SiteHeader.tsx`.

---

## ⚠️ Lưu Ý & Quyết Định Đã Chốt
- Dùng thẳng lệnh **`pnpm`** (không cần viết dài `corepack pnpm`).
- `apps/web` ghim `typescript@^5.9.3` (vì Next.js 15 chưa tương thích TS `7.0.2` ở root).
- Quy tắc đặt tên: dùng tiền tố rõ ngữ cảnh (`SiteHeader`, `SiteFooter`, sau này có thể thêm `EditorHeader`).
- Quy tắc ranh giới Modular Monolith: xem [Arch.md](../../Arch.md).
- Khi gặp bug hoặc vướng mắc kỹ thuật đáng ghi lại → lưu vào `docs/issues/`.
