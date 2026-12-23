```text
05 — Layouts (PublicLayout & RootLayout)

──────────────────────────────────────────────────────────

PHẦN A — apps/web/src/app/(public)/layout.tsx
- Bọc toàn bộ route trong (public)/: /, /blog, /hobbies, /posts/[slug].
- (public) có ngoặc tròn = Route Group (không hiện trên URL).

import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

──────────────────────────────────────────────────────────

PHẦN B — apps/web/src/app/layout.tsx
- Bọc ThemeProvider cho toàn app.
- suppressHydrationWarning tránh warning khi class="dark" được thêm trước hydrate.

import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Sang.dev — Blog & Digital Garden",
  description: "Ghi chép về Backend, Next.js, NestJS & sở thích cá nhân.",
};

const themeScript = `
  (function () {
    try {
      var saved = localStorage.getItem('theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

──────────────────────────────────────────────────────────

CHECK:
  pnpm --filter @repo/web dev
  -> Mở http://localhost:3000
  -> Bấm đổi sáng/tối -> F5 xem có giữ theme không
```
