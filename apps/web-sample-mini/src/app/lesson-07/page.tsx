
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function Lesson07Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <header className="flex items-center justify-between border-b border-border pb-4">
        <h1 className="text-xl font-bold">Demo Đa Theme</h1>
        <ThemeToggle />
      </header>
      <section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
        <p className="text-sm text-muted-foreground text-red-500">
          Card này tự đổi màu nhờ CSS variables & Tailwind v4 @theme inline.
        </p>
      </section>
    </main>
  );
}