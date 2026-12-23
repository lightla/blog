import {
  currentTheme,
  formatTitle,
  samplePost,
  tags,
} from "@/lib/basic-ts-demo";

// Next.js bắt buộc `export default` cho page.tsx
export default function Lesson01Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-2 p-8">
      <h1 className="text-2xl font-bold">{formatTitle(samplePost)}</h1>
      <p>Theme: {currentTheme}</p>
      <p>Tags: {tags.join(", ")}</p>
    </main>
  );
}