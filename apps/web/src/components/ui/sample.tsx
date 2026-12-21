/**
 * SAMPLE.TSX — Mẫu tham khảo các nguyên tắc viết React / shadcn/ui
 * (File này chỉ để đọc học trong docs/tasks/, không import vào app.)
 */

import Link from "next/link";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// ─────────────────────────────────────────────────────────────────────
// 1. DÙNG COMPONENT GỐC KHI CHỈ HIỂN THỊ NHÃN TĨNH
// ─────────────────────────────────────────────────────────────────────
export function StaticTagExample() {
  return <Badge variant="secondary">NestJS</Badge>;
}

// ─────────────────────────────────────────────────────────────────────
// 2. COMPOSITION > INHERITANCE (TRÁNH BÙNG NỔ COMPONENT)
//    Không tạo <BadgeLink>, <ButtonLink>, <CardLink>...
//    Thay vào đó có 2 cách:
// ─────────────────────────────────────────────────────────────────────
export function CompositionExamples() {
  return (
    <div className="flex items-center gap-3">
      {/* Cách A: Mượn class qua badgeVariants() gắn thẳng lên <Link> */}
      <Link
        href="/?tag=nestjs"
        className={badgeVariants({ variant: "secondary" })}
      >
        NestJS
      </Link>

      {/* Cách B: Dùng prop `asChild` (Radix Slot) để gộp style Button vào <Link>
          -> HTML render ra đúng 1 thẻ <a>, không bọc <button> quanh <a> */}
      <Button asChild variant="outline">
        <Link href="/blog">Xem blog</Link>
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 3. KHI NÀO TÁCH COMPONENT RIÊNG? (RULE OF THREE)
//    - Dùng thẳng nếu chỉ xuất hiện 1-2 chỗ và không có logic riêng.
//    - Tách ra khi:
//        (1) Lặp lại >= 3 lần (vd: thẻ Tag xuất hiện ở /, /blog, /posts/[slug])
//        (2) Có state / event / logic riêng (vd: ThemeToggle, ReadingProgress)
//        (3) JSX dài (> ~50 dòng) hoặc có tên nghiệp vụ rõ ràng (vd: PostCard)
// ─────────────────────────────────────────────────────────────────────
interface TagLinkProps {
  tag: string;
  active?: boolean;
  basePath?: string;
}

export function TagLink({ tag, active = false, basePath = "/" }: TagLinkProps) {
  return (
    <Link
      href={`${basePath}?tag=${encodeURIComponent(tag)}`}
      className={badgeVariants({
        variant: active ? "default" : "secondary",
      })}
    >
      {tag}
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────
// 4. AHA — AVOID HASTY ABSTRACTIONS (ĐỪNG TÁCH QUÁ SỚM)
//    ❌ Tránh: tạo 1 component nhận 10 optional props (isBig, hasIcon,
//       showDate, isLink, roundedFull, customPadding...) chỉ để "dự phòng".
//    ✅ Nên: cứ viết thẳng, khi lặp thật đến lần thứ 3 mới tách -> lúc đó
//       bạn biết chính xác props nào cần thiết.
// ─────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────
// 5. SERVER COMPONENT vs CLIENT COMPONENT
//    - Mặc định mọi file trong Next.js App Router là Server Component.
//    - Chỉ thêm "use client" ở đầu file NHỎ NHẤT có:
//      useState, useEffect, onClick, localStorage, window/document.
//    - Các component phía trên KHÔNG có "use client" nên đều chạy trên Server.
// ─────────────────────────────────────────────────────────────────────
