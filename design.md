# Design Guide — Modern Blog

Phong cách thiết kế: **tối giản, sạch, ưu tiên trải nghiệm đọc** (tham khảo Vercel, Linear, Lee Robinson).  
Hỗ trợ cả **Light mode** và **Dark mode** (`[◐]`).

---

## 1. Wireframe Trang chủ (`/`)

```text
┌──────────────────────────────────────────────────────────────────────┐
│  [logo] Sang.dev               Blog   Tags   About       [⌘K] [◐]   │  ← Sticky Header
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   Hi, I'm Sang.                                                      │
│   Ghi chép về Backend, Next.js, NestJS & System Design.              │  ← Hero gọn
│                                                                      │
│   [All]  [NestJS]  [Next.js]  [Architecture]  [Database]             │  ← Filter Tags
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  [  Cover Image (16:9)  ]   ★ FEATURED                         │  │
│  │                             Modular Monolith với NestJS        │  │  ← Featured Post
│  │                             Cách tổ chức ranh giới module...   │  │
│  │                             NestJS · 8 min read · 21/12/2026   │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐  │
│  │ [      Cover Image      ]    │  │ [      Cover Image      ]    │  │
│  │ Next.js App Router cho BE Dev│  │ Auth JWT HttpOnly Cookie     │  │  ← Post Grid
│  │ Map tư duy từ Controller...  │  │ Forward cookie qua Server... │  │
│  │ Next.js · 6 min · 18/12/2026 │  │ Auth · 10 min · 15/12/2026   │  │
│  └──────────────────────────────┘  └──────────────────────────────┘  │
│                                                                      │
│                          [ ← Prev  1 / 4  Next → ]                   │  ← Pagination
├──────────────────────────────────────────────────────────────────────┤
│  © 2026 Sang.dev                              RSS   GitHub   Admin   │  ← Footer
└──────────────────────────────────────────────────────────────────────┘
```

Cấu trúc file cho Trang chủ (`apps/web/src/`):
```text
app/(public)/layout.tsx             ◄── HomeLayout (khung chung cho public pages)
├── components/layout/Header.tsx    ◄── HomeHeader (logo, Blog, Hobbies, [+ New Post], ThemeToggle, Login)
├── {children}                      ◄── HomeBody: app/(public)/page.tsx
│   ├── components/home/Hero.tsx              (hoặc viết thẳng trong page.tsx nếu ngắn)
│   ├── features/posts/components/TagFilter.tsx       ◄── [All] [NestJS] [Next.js]...
│   ├── features/posts/components/FeaturedPost.tsx    ◄── bài nổi bật
│   ├── features/posts/components/PostGrid.tsx        ◄── lưới 2 cột
│   │   └── features/posts/components/PostCard.tsx    ◄── 1 thẻ bài
│   └── components/ui/pagination.tsx                  ◄── [← Prev 1 / 4 Next →]
└── components/layout/Footer.tsx    ◄── HomeFooter
```

---

## 2. Wireframe Trang đọc bài (`/posts/[slug]`)

```text
┌──────────────────────────────────────────────────────────────────────┐
│  ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │  ← Reading Progress
│  ← Back to Blog                Sang.dev                        [◐]   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│     [NestJS] [Architecture]                                          │
│     Modular Monolith với NestJS từ A đến Z                           │
│     By Sang · 21/12/2026 · 8 min read                                │
│     ┌────────────────────────────────────────┐   ┌────────────────┐  │
│     │            Cover Image                 │   │ ON THIS PAGE   │  │
│     └────────────────────────────────────────┘   │                │  │
│                                                  │ ▌ 1. Tại sao   │  │  ← Sticky ToC
│     Nội dung bài viết (max-w-prose, ~65 ký tự    │   2. Ranh giới │  │     (desktop)
│     mỗi dòng cho dễ đọc, font sans + mono).      │   3. Ví dụ     │  │
│                                                  │   4. Kết luận  │  │
│     ┌────────────────────────────────────────┐   └────────────────┘  │
│     │ // code block có syntax highlight + copy│                      │
│     │ export class PostsService { ... }      │                       │
│     └────────────────────────────────────────┘                       │
│                                                                      │
│     ──────────────────────────────────────────                       │
│     [ ← Bài trước: ... ]              [ Bài tiếp theo: ... → ]       │
└──────────────────────────────────────────────────────────────────────┘
```

Cấu trúc file cho Trang đọc bài (`apps/web/src/`):
```text
app/(public)/posts/[slug]/page.tsx
├── features/posts/components/ReadingProgress.tsx     ("use client")
├── features/posts/components/InlinePostActions.tsx   ("use client" — chỉ hiện khi role === ADMIN)
├── features/posts/components/PostContent.tsx         (Markdown + code highlight)
├── features/posts/components/TableOfContents.tsx     ("use client" — sticky bên phải desktop)
└── features/posts/components/PostPrevNext.tsx        (bài trước / bài tiếp theo)
```

---

## 3. Wireframe Trang Admin (`/admin/posts` & Editor)

```text
┌──────────────────────────────────────────────────────────────────────┐
│  Sang.dev Admin      Posts   Tags                      [+ New Post]  │
├──────────────────────────────────────────────────────────────────────┤
│  Title                              Status       Updated    Actions  │
│  ──────────────────────────────────────────────────────────────────  │
│  Modular Monolith với NestJS        [PUBLISHED]  21/12      Edit Del │
│  Auth JWT HttpOnly Cookie           [DRAFT]      18/12      Edit Del │
└──────────────────────────────────────────────────────────────────────┘

Editor (/admin/posts/new | /admin/posts/[id]/edit):
┌──────────────────────────────────────────────────────────────────────┐
│  ← Back               [ Save Draft ]   [ Publish ]                   │
├───────────────────────────────────┬──────────────────────────────────┤
│  Title: [______________________]  │                                  │
│  Slug:  [______________________]  │         Live Preview             │
│  Tags:  [NestJS] [x]  [+ tag]     │        (Markdown render)         │
│  Cover: [Upload / URL]            │                                  │
│  Markdown Editor                  │                                  │
│  ┌─────────────────────────────┐  │                                  │
│  │ ## 1. Tại sao               │  │                                  │
│  │ ...                         │  │                                  │
│  └─────────────────────────────┘  │                                  │
└───────────────────────────────────┴──────────────────────────────────┘
```

Cấu trúc file cho Tạo / Sửa bài & Đăng nhập (`apps/web/src/`):
```text
app/(public)/posts/new/page.tsx         ──▶  features/posts/components/PostEditor.tsx ("use client")
app/(public)/posts/[slug]/edit/page.tsx ──▶  features/posts/components/PostEditor.tsx ("use client")
app/(auth)/login/page.tsx               ──▶  features/auth/components/LoginForm.tsx   ("use client")
```

---

## 4. Nguyên tắc đặt file (3 giây là chọn đúng chỗ)

| Câu hỏi | Đặt ở đâu | Ví dụ |
|---|---|---|
| Dùng cho khung trang (header/footer/theme)? | `components/layout/` | `Header.tsx`, `Footer.tsx`, `ThemeToggle.tsx` |
| UI chung, **không biết** post/auth là gì? | `components/ui/` (shadcn/ui) | `button.tsx`, `badge.tsx`, `card.tsx`, `pagination.tsx` |
| Gắn với **nghiệp vụ** (post, tag, auth)? | `features/<tên>/components/` | `FeaturedPost.tsx`, `PostGrid.tsx`, `PostCard.tsx`, `TagFilter.tsx`, `LoginForm.tsx` |
| Là route/URL (chỉ lắp ghép + gọi data)? | `app/**/page.tsx`, `layout.tsx` | `app/(public)/page.tsx`, `app/(public)/layout.tsx` |

> **Mẹo gọn:** Nếu `Hero` chỉ dùng đúng 1 lần trên trang chủ và ngắn (< 30 dòng), viết thẳng trong `app/(public)/page.tsx` cũng được — đừng tách file quá sớm. Chỉ tách ra `features/` hoặc `components/` khi bắt đầu dài hoặc tái sử dụng.

---

## 5. Quy ước thị giác cơ bản

- **Typography:** `Inter` / `Geist` cho nội dung, `JetBrains Mono` / `Geist Mono` cho code block.
- **Độ rộng đọc:** Nội dung bài viết giới hạn `max-w-prose` (~65 ký tự/dòng); khung ngoài `max-w-5xl` (1024px) hoặc `max-w-6xl` (1152px).
- **Màu sắc:** Nền trung tính (`zinc`/`neutral`), 1 màu nhấn duy nhất (accent) cho link/tag active/reading progress.
- **Responsive:** Mobile 1 cột (ẩn Sticky ToC, thu gọn vào nút dropdown nếu cần); Desktop Post Grid 2 cột.
