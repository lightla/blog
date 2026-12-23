

export default function BlogTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  // Remount mỗi lần chuyển trang con (hữu ích cho animation vào trang)
  return <div className="space-y-4">{children}</div>;
}