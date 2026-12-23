```text
01 — ThemeProvider
File: apps/web/src/components/layout/ThemeProvider.tsx

──────────────────────────────────────────────────────────

MỤC ĐÍCH:
- Giữ state theme ("light" | "dark") cho toàn app.
- Dùng React Context để ThemeToggle ở sâu bên trong đọc/đổi được theme.
- Cần "use client" vì dùng useState, useEffect, localStorage, document.

──────────────────────────────────────────────────────────

CODE:

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const initial: Theme =
      saved === "dark" || (!saved && prefersDark) ? "dark" : "light";

    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme phải nằm trong <ThemeProvider>");
  }
  return ctx;
}

──────────────────────────────────────────────────────────

MỐI NỐI:
- Bọc ở:  src/app/layout.tsx (05)
- Gọi ở:  src/components/layout/ThemeToggle.tsx (02)
```
