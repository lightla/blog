import Link from "next/link";


export default function HomePage() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-bold">web-sample-mini</h1>
      <p className="text-zinc-600">
        App Next.js tối giản để thực hành từng bài học trong{" "}
        <code>docs/lessions/lession-all.md</code>.
      </p>

      LINK:
      <ul>
        <li><Link href="/lesson-01" className="text-blue-400">Lesson 01</Link></li>
        <li><Link href="/lesson-02" className="text-blue-400">Lesson 02</Link></li>
        <li><Link href="/lesson-04" className="text-blue-400">Lesson 04</Link></li>
        <li><Link href="/lesson-05" className="text-blue-400">Lesson 05</Link></li>
        <li><Link href="/lesson-06" className="text-blue-400">Lesson 06</Link></li>
        <li><Link href="/lesson-07" className="text-blue-400">Lesson 07</Link></li>
        <li><Link href="/zod-demo" className="text-blue-400">zod-demo</Link></li>
      </ul>
    </main>
  );
}
