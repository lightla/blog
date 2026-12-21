```text
VIEW 1 — TOÀN CẢNH MONOREPO

blog/
├── apps/
│   ├── api/                 # Backend NestJS (Layered + Modular Monolith)
│   └── web/                 # Frontend Next.js (App Router + Feature-based)
├── packages/
│   ├── shared/              # Contract dùng chung BE & FE (Zod, types, constants)
│   └── typescript-config/   # base.json dùng chung
├── docker-compose.yml       # 1 container Postgres
├── pnpm-workspace.yaml
├── package.json
└── turbo.json

──────────────────────────────────────────────────────────

VIEW 2 — CHI TIẾT apps/api (NestJS)

apps/api/src/
├── config/                       # Env validation, app config
├── database/                     # Kết nối DB, migration, seed (1 DB: Postgres)
├── common/                       # Guards, interceptors, filters, decorators
├── modules/
│   ├── auth/                     # JWT + HttpOnly Cookie, role guard
│   ├── users/                    # Expose UsersService cho module khác dùng
│   ├── media/                    # Upload ảnh (cover, gallery)
│   └── posts/                    # ◄── Ví dụ 1 module hoàn chỉnh
│       ├── posts.module.ts       # Khai báo module, export public service
│       ├── posts.controller.ts   # GET /posts, POST /posts, PATCH /:id, DELETE /:id
│       ├── posts.service.ts      # Business logic (gọi repo / UsersService)
│       ├── posts.repository.ts   # Query bảng `posts` (KHÔNG join bảng module khác)
│       ├── entities/
│       │   └── post.entity.ts
│       ├── dto/
│       │   ├── create-post.dto.ts
│       │   └── query-post.dto.ts
│       └── index.ts              # Public API của module
├── main.ts
└── app.module.ts

──────────────────────────────────────────────────────────

VIEW 3 — CHI TIẾT apps/web (Next.js App Router)

apps/web/src/
├── app/                          # Routing, layout, page mỏng (Server Component mặc định)
│   ├── (public)/
│   │   ├── page.tsx              # Trang chủ: nổi bật, lọc Tech / Hobbies, tags
│   │   ├── blog/page.tsx         # Mảng Tech (code, architecture)
│   │   ├── hobbies/page.tsx      # Mảng Manga, Anime, review, gallery
│   │   └── posts/
│   │       ├── new/page.tsx      # Tạo bài (chỉ role ADMIN)
│   │       └── [slug]/
│   │           ├── page.tsx      # Đọc bài (ADMIN thấy luôn nút Edit/Delete/Publish)
│   │           ├── edit/page.tsx # Sửa bài trực tiếp (chỉ role ADMIN)
│   │           ├── loading.tsx
│   │           └── not-found.tsx
│   ├── (auth)/login/page.tsx
│   ├── layout.tsx
│   └── globals.css
│
├── features/                     # Gom nghiệp vụ theo domain (= modules/ bên BE)
│   ├── auth/
│   │   ├── api.ts
│   │   ├── components/LoginForm.tsx   # "use client"
│   │   └── index.ts
│   └── posts/                    # ◄── Ví dụ 1 feature hoàn chỉnh
│       ├── api.ts                # getPosts(), getPostBySlug(), createPost()...
│       ├── components/
│       │   ├── PostCard.tsx      # Server Component
│       │   ├── PostList.tsx      # Server Component
│       │   ├── PostContent.tsx   # Markdown + syntax highlight
│       │   └── PostEditor.tsx    # "use client" (form tạo/sửa + preview)
│       ├── hooks/
│       │   └── usePostFilter.ts  # "use client" (khi có state phức tạp)
│       ├── types.ts              # Type riêng UI (nếu khác @repo/shared)
│       └── index.ts              # Public API của feature
│
├── components/                   # UI dùng chung toàn app (KHÔNG dính nghiệp vụ)
│   ├── ui/                       # Button, Input, Modal, Badge...
│   └── layout/                   # Header, Footer, ThemeToggle...
│
└── lib/                          # Hạ tầng dùng chung FE
    ├── http.ts                   # Wrapper fetch (baseURL, forward cookie, handle error)
    ├── env.ts                    # Validate env
    └── utils.ts                  # Format date, classnames...

──────────────────────────────────────────────────────────

VIEW 4 — CHI TIẾT packages/shared (Contract dùng chung)

packages/shared/src/
├── schemas/
│   ├── post.schema.ts            # createPostSchema, updatePostSchema, queryPostSchema
│   └── auth.schema.ts            # loginSchema, registerSchema
├── types/
│   ├── post.types.ts             # PostResponse, PostSummary, PostStatus, ContentType
│   └── pagination.types.ts       # PaginatedResponse<T>
├── constants/
│   └── roles.ts                  # UserRole, error codes
└── index.ts                      # Re-export toàn bộ @repo/shared

──────────────────────────────────────────────────────────

QUY TẮC PHỤ THUỘC (Modular Monolith)

FE:  app/  ──▶  features/  ──▶  components/ , lib/ , @repo/shared
     - Cấm components/ import ngược từ features/
     - Cấm feature A chọc sâu vào file nội bộ của feature B (qua index.ts)

BE:  controller  ──▶  service  ──▶  repository (chỉ đụng bảng của module mình)
     - Module giao tiếp với nhau qua public service / interface (cấm import vòng)
     - Contract/DTO rõ qua @repo/shared để sau này tách microservice chỉ đổi transport
     - 1 hệ Auth (Nest JWT HttpOnly Cookie), 1 DB (Postgres), không tách Admin/User mode
```
