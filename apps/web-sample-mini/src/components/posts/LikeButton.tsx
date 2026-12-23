
"use client";

import { useState } from "react";

export function LikeButton({ initialCount }: { initialCount: number }) {
  const [count, setCount] = useState(initialCount);

  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      className="rounded bg-zinc-900 px-3 py-1.5 text-sm text-white"
    >
      Thích ({count})
    </button>
  );
}