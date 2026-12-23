```text
04 — SiteFooter
File: apps/web/src/components/layout/SiteFooter.tsx

──────────────────────────────────────────────────────────

MỤC ĐÍCH:
- Chân trang tĩnh nằm dưới cùng website.

──────────────────────────────────────────────────────────

CODE:

import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>© 2026 Sang.dev</p>
        <div className="flex items-center gap-4">
          <Link href="/blog" className="hover:text-foreground">
            Blog
          </Link>
          <Link href="/hobbies" className="hover:text-foreground">
            Hobbies
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

──────────────────────────────────────────────────────────

MỐI NỐI:
- Gắn vào: src/app/(public)/layout.tsx (05)
```
