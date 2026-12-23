"use client";

import { useEffect, useState } from "react";

export function WindowWidthBadge() {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    setWidth(window.innerWidth);
  }, []);

  return (
    <p className="text-sm text-zinc-600">
      Độ rộng màn hình: {width === null ? "Đang đo..." : `${width}px`}
    </p>
  );
}