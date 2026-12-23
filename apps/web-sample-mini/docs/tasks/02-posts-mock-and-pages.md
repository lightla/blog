```text
PHASE 2 — MOCK DATA & CÁC TRANG ĐỌC (TỰ TAY LÀM)

MỤC TIÊU HỌC REACT & NEXT.JS:
- Hiểu data flow 1 chiều trong feature-based: types -> mock -> api -> index -> component -> page
- Hiểu async Server Component & fetch dữ liệu trực tiếp trong page.tsx
- Hiểu props typing (TypeScript + React)
- Hiểu dynamic route [slug], searchParams (Promise trong Next 15), loading.tsx, not-found.tsx
- Hiểu useEffect + cleanup (IntersectionObserver, scroll listener)

──────────────────────────────────────────────────────────

SƠ ĐỒ MỐI NỐI CỦA FEATURE "posts":

  [Tầng dữ liệu]
    features/posts/types.ts       (định nghĩa hình dạng Post, PostStatus, ContentType)
         │
         ▼
    features/posts/mock.ts        (mảng MOCK_POSTS: 3 ARTICLE + 2 REVIEW + 1 GALLERY)
         │
         ▼
    features/posts/api.ts         (hàm async: getPosts, getPostBySlug, getAllTags...)
         │                         ▲  Sau này có NestJS thì CHỈ sửa file này!
         ▼                         │
    features/posts/index.ts       (public API: re-export mọi thứ app/ được phép import)

  [Tầng giao diện]
    app/(public)/page.tsx         (Server - đọc searchParams, gọi getPosts & getAllTags)
      ├── TagFilter.tsx           (Server - render <Link href="/?tag=...">)
      ├── FeaturedPost.tsx        (Server - nhận prop post: Post)
      ├── PostGrid.tsx            (Server - nhận prop posts: Post[], map -> PostCard)
      │     └── PostCard.tsx      (Server - nhận prop post: Post, bọc <Link href="/posts/...">)
      └── ui/pagination.tsx       (Server - UI chung, nhận currentPage/totalPages/basePath)

  [Trang đọc bài]
    app/(public)/posts/[slug]/page.tsx
      ├── ReadingProgress.tsx     (Client - nghe window scroll -> set width %)
      ├── PostContent.tsx         (Server - biến Markdown thành JSX an toàn)
      ├── TableOfContents.tsx     (Client - IntersectionObserver highlight heading đang đọc)
      └── PostPrevNext.tsx        (Server - nhận prev/next post)

──────────────────────────────────────────────────────────

BƯỚC 1 — TẠO src/lib/utils.ts (thêm formatDate)

  - Giữ hàm cn() có sẵn của shadcn/ui.
  - Thêm:
    export function formatDate(dateStr: string): string {
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(dateStr));
    }

──────────────────────────────────────────────────────────

BƯỚC 2 — TẠO src/features/posts/types.ts

  - export type PostStatus = "DRAFT" | "PUBLISHED";
  - export type ContentType = "ARTICLE" | "REVIEW" | "GALLERY";
  - export interface TocItem { id: string; text: string; level: 2 | 3; }
  - export interface Post {
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      content: string;           // Markdown
      contentType: ContentType;
      status: PostStatus;
      tags: string[];
      coverColor: string;        // Tailwind gradient class (không phụ thuộc ảnh ngoài)
      readingTime: number;       // phút đọc
      publishedAt: string;       // ISO date
      featured?: boolean;
      rating?: number;           // cho REVIEW manga/anime (vd 9.5)
    }

──────────────────────────────────────────────────────────

BƯỚC 3 — TẠO src/features/posts/mock.ts

  - Tạo mảng export const MOCK_POSTS: Post[] = [ ... ] gồm 5-6 bài:
    • 3 bài ARTICLE (có heading "## ", "### ", code block ```ts ... ```)
    • 2 bài REVIEW (manga/anime có rating)
    • 1 bài DRAFT (để sau này test inline admin)

──────────────────────────────────────────────────────────

BƯỚC 4 — TẠO src/features/posts/api.ts (mô phỏng API bất đồng bộ)

  Tại sao lại viết async dù đang đọc mảng mock?
  - Vì bên NestJS thật API sẽ trả Promise.
  - Viết async ngay từ đầu giúp page.tsx không phải đổi cấu trúc khi nối BE.

  Các hàm cần viết:
  1. getPosts({ type?, tag?, page = 1, pageSize = 4, includeDrafts = false })
     -> lọc status (nếu !includeDrafts chỉ lấy PUBLISHED)
     -> lọc theo type, tag (nếu có)
     -> sắp xếp publishedAt giảm dần
     -> cắt slice phân trang
     -> trả { items, total, page, totalPages }
  2. getPostBySlug(slug): tìm trong MOCK_POSTS, trả Post | null
  3. getAllTags(type?): gom tất cả tag duy nhất từ bài đã publish
  4. getAdjacentPosts(slug): trả { prev: Post | null, next: Post | null }
  5. extractToc(markdown): duyệt từng dòng, bắt "## " (level 2) và "### " (level 3)
     -> tạo id dạng slugify(text) -> trả TocItem[]

──────────────────────────────────────────────────────────

BƯỚC 5 — TẠO src/features/posts/components/ (từng mảnh nhỏ)

  5.1. PostCard.tsx (Server)
       - Nhận { post: Post }.
       - Bọc toàn thẻ bằng <Link href={`/posts/${post.slug}`}>.
       - Dùng Card, Badge từ @/components/ui/.
       - Hiện cover 16:9 (div với gradient post.coverColor), title, excerpt (line-clamp-2),
         tags, readingTime + formatDate(post.publishedAt), rating nếu có.

  5.2. PostGrid.tsx (Server)
       - Nhận { posts: Post[] }.
       - Nếu rỗng: hiện empty state gọn gàng.
       - Nếu có: <div className="grid grid-cols-1 gap-6 md:grid-cols-2"> map PostCard (nhớ key={post.id}).

  5.3. FeaturedPost.tsx (Server)
       - Nhận { post: Post }.
       - Layout 2 cột trên md+: cover trái, nội dung + badge "Featured" phải.

  5.4. TagFilter.tsx (Server — học tư duy URL làm state!)
       - Nhận { tags: string[]; activeTag?: string; basePath: string }.
       - Không cần useState! Mỗi nút là một <Link>:
         • All -> href={basePath}
         • Tag -> href={`${basePath}?tag=${encodeURIComponent(tag)}`}
       - Lợi ích: copy link gửi người khác vẫn giữ đúng filter, F5 không mất!

  5.5. ReadingProgress.tsx ("use client" — học useEffect + cleanup!)
       - State: const [progress, setProgress] = useState(0)
       - useEffect:
         • Hàm onScroll tính (scrollY / (scrollHeight - innerHeight)) * 100
         • window.addEventListener("scroll", onScroll, { passive: true })
         • return () => window.removeEventListener("scroll", onScroll)   ◄── CLEANUP!
       - Render thanh div fixed top-0 left-0 h-0.5 bg-primary style={{ width: `${progress}%` }}

  5.6. TableOfContents.tsx ("use client" — học IntersectionObserver!)
       - Nhận { items: TocItem[] }.
       - State activeId: string.
       - useEffect: tạo IntersectionObserver theo dõi document.getElementById(item.id).
       - Nhớ return () => observer.disconnect() khi unmount!
       - Render list <a href={`#${item.id}`}> sticky top-20.

  5.7. PostContent.tsx (Server)
       - Viết parser Markdown nhỏ tách block (code ```, h2 ##, h3 ###, quote >, list -, p).
       - Gắn id={slugify(text)} vào h2/h3 khớp với extractToc().
       - Render JSX trực tiếp (KHÔNG dùng dangerouslySetInnerHTML để tránh XSS).

  5.8. PostPrevNext.tsx (Server)
       - Nhận { prev: Post | null; next: Post | null }.
       - 2 <Link> đặt flex/grid justify-between.

──────────────────────────────────────────────────────────

BƯỚC 6 — TẠO src/features/posts/index.ts

  - Export public API của feature (types, api functions, components).
  - Quy tắc Arch.md: app/ CHỈ import từ "@/features/posts", không chọc sâu file con.

──────────────────────────────────────────────────────────

BƯỚC 7 — TẠO src/components/ui/pagination.tsx (UI chung)

  - Nhận { currentPage: number; totalPages: number; buildHref: (page: number) => string }
    (hoặc basePath + queryParams).
  - Nếu totalPages <= 1 thì return null.
  - Render [← Prev]  1 / 4  [Next →] dùng <Link> + Button shadcn.

──────────────────────────────────────────────────────────

BƯỚC 8 — LẮP GHÉP VÀO CÁC TRANG (app/(public)/)

  8.1. app/(public)/page.tsx (Trang chủ /)
       - Lưu ý Next.js 15: searchParams là Promise!
         export default async function HomePage({
           searchParams,
         }: {
           searchParams: Promise<{ tag?: string; page?: string }>;
         }) {
           const { tag, page } = await searchParams;
           ...
         }
       - Gọi song song bằng Promise.all([getPosts(...), getAllTags()]).
       - Lắp: Hero -> TagFilter -> FeaturedPost -> PostGrid -> Pagination.

  8.2. app/(public)/blog/page.tsx
       - Giống trang chủ nhưng truyền type: "ARTICLE".

  8.3. app/(public)/hobbies/page.tsx
       - Lọc contentType !== "ARTICLE" (REVIEW & GALLERY).

  8.4. app/(public)/posts/[slug]/page.tsx
       - params cũng là Promise<{ slug: string }> trong Next 15!
       - Gọi getPostBySlug(slug); nếu null -> gọi notFound() từ "next/navigation".
       - Gọi extractToc(post.content) và getAdjacentPosts(slug).
       - Thêm generateMetadata({ params }) để set <title> và description động cho SEO.
       - Layout 2 cột desktop: PostContent (max-w-prose) + TableOfContents (hidden lg:block).
       - Tạo thêm loading.tsx (skeleton đơn giản) và not-found.tsx (nút quay về /).

──────────────────────────────────────────────────────────

BƯỚC 9 — TỰ KIỂM TRA HIỂU BÀI

  1. Chạy: pnpm --filter @repo/web check-types && pnpm --filter @repo/web build
  2. Chạy: pnpm --filter @repo/web dev
  3. Test: lọc tag -> kiểm tra URL có ?tag=... -> F5 xem có giữ tag không.
  4. Test: mở /posts/slug-khong-ton-tai -> xem not-found.tsx có chạy không.
  5. Tự trả lời 3 câu hỏi:
     - Vì sao dùng URL (?tag=...) thay vì useState để lọc tag?
     - Vì sao useEffect trong ReadingProgress & TableOfContents phải có return cleanup?
     - Khi mai mốt có NestJS, bạn sẽ phải sửa những file nào trong features/posts/?
```
