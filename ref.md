```text
REF — MỤC LỤC TỔNG & CONTEXT NHANH (SESSION HANDOFF)

MỤC ĐÍCH:
- Học sâu Next.js (App Router) + NestJS + Modular Monolith qua 1 Personal Blog
  dùng được thật (2 mảng: /blog Tech, /hobbies Manga/Anime/Review/Gallery).
- Inline Admin 2-trong-1: không tách /admin; role ADMIN sửa bài trực tiếp.
- Thứ tự làm: FE mock data (apps/web) -> packages/shared -> BE NestJS (apps/api).

──────────────────────────────────────────────────────────

TÀI LIỆU CHÍNH:
- OVERVIEW.md        : Mục đích, thể loại, core scope, inline admin, cái KHÔNG làm
- Arch.md            : 4 view thư mục (Monorepo, api, web, shared) + rule phụ thuộc
- design.md          : Wireframe từng trang + cây file ngay dưới từng wireframe
- decisions.md       : Quyết định kỹ thuật (typescript-config chung vs eslint riêng)

TASKS (TỰ TAY LÀM, CODEBLOCK GỌN):
- docs/tasks/TASK.md               : Checklist tổng 6 Phase
- docs/tasks/01-theme-provider.md  : ThemeProvider (Context, useState, useEffect)
- docs/tasks/02-theme-toggle.md    : ThemeToggle (hydration mounted trick)
- docs/tasks/03-site-header.md     : SiteHeader (Server Component + Link)
- docs/tasks/04-site-footer.md     : SiteFooter
- docs/tasks/05-layouts.md         : PublicLayout & RootLayout

──────────────────────────────────────────────────────────

VÙNG CODE:
- apps/web/          : App chính (Next.js 15 + Tailwind v4 + shadcn/ui, TS 5.9.3)
- apps/web-sample/   : Micro-sample ngắn gọn, 1 file = 1 flow nhỏ (có pnpm riêng)
- apps/api/          : NestJS (skeleton rỗng, làm sau)
- packages/shared/   : Contract Zod/types/constants dùng chung (làm sau)

──────────────────────────────────────────────────────────

QUY ƯỚC LÀM VIỆC:
- User tự tay code từng bước từ docs/tasks/ -> KHÔNG tự ý code thay.
- File code (.tsx/.ts) đặt thẳng vào apps/web/ hoặc apps/web-sample/ (không để trong docs).
- File .md hướng dẫn: viết gọn, ưu tiên đặt trong 1 codeblock, ngăn cách bằng ────.
- Dùng thẳng `pnpm` (đã bật tại ~/.local/bin/pnpm, v11.25.0).
- Đặt tên rõ ngữ cảnh: SiteHeader, SiteFooter (sau này có thể thêm EditorHeader).
- shadcn-ui/cn (`npm i cn`) là package chính chủ có thật (thay clsx + tailwind-merge).
```
