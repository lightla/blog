"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button type="button" disabled className="rounded border px-3 py-1 text-sm">
        ...
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
      >
        {isDark ? "Light" : "Dark"}
      </button>
      <button
        type="button"
        onClick={() => setTheme("warm")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        Warm
      </button>
      <button
        type="button"
        onClick={() => setTheme("system")}
        className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
      >
        System ({theme})
      </button>
    </div>
  );
}