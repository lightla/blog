```text
03 — SiteHeader
File: apps/web/src/components/layout/SiteHeader.tsx

──────────────────────────────────────────────────────────

MỤC ĐÍCH:
- Thanh điều hướng sticky trên cùng cho toàn website.
- Không có "use client" -> Server Component (vẫn nhúng được ThemeToggle).
- Dùng <Link> của next/link để chuyển trang không reload toàn trang.

──────────────────────────────────────────────────────────

CODE:

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-base font-semibold tracking-tight">
          Sang.dev
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link
            href="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            href="/blog"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Blog
          </Link>
          <Link
            href="/hobbies"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Hobbies
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

──────────────────────────────────────────────────────────

MỐI NỐI:
- Nhúng:    ThemeToggle.tsx (02)
- Gắn vào:  src/app/(public)/layout.tsx (05)
- Sau này:  Phase 3 thêm [+ New Post] & Login vào cuối <nav>
```
