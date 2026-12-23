
export function PostSummary({ title }: { title: string }) {
  return (
    <aside className="rounded border p-3 text-sm">
      <strong>Tóm tắt (Server Component):</strong> {title} — 0KB JS gửi xuống browser.
    </aside>
  );
}