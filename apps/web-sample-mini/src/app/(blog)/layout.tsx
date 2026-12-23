
export default function BlogGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <nav className="mb-4 border-b pb-2 text-sm text-zinc-500">
        Menu riêng của khu Blog (layout giữ nguyên khi chuyển trang con)
      </nav>
      <main>{children}</main>
    </div>
  );
}