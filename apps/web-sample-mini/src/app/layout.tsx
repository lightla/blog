import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "web-sample-mini",
  description: "Minimal Next.js App Router sandbox for progressive lessons",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning className="bg-green-100">
      <body className="antialiased">{children}</body>
    </html>
  );
}
