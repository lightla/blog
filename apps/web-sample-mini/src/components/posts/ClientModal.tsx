"use client";

import { useState } from "react";

export function ClientModal({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded border px-3 py-1.5 text-sm"
      >
        {open ? "Đóng hộp thoại" : title}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}