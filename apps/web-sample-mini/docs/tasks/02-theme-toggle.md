```text
02 — ThemeToggle
File: apps/web/src/components/layout/ThemeToggle.tsx

──────────────────────────────────────────────────────────

MỤC ĐÍCH:
- Nút đổi Light / Dark đặt trên SiteHeader.
- Dùng state `mounted` để tránh hydration mismatch giữa server và client.

──────────────────────────────────────────────────────────

CODE:

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Đổi giao diện sáng/tối"
    >
      {mounted && theme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </Button>
  );
}

──────────────────────────────────────────────────────────

MỐI NỐI:
- Lấy state từ: ThemeProvider.tsx (01)
- Dùng UI:      src/components/ui/button.tsx (shadcn/ui)
- Gắn vào:      SiteHeader.tsx (03)
```
