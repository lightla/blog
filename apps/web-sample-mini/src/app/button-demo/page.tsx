import { Button } from "@/components/ui/button";

export default function ButtonDemoPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-8">
      <h1 className="text-xl font-bold">Button Variants (shadcn/ui pattern)</h1>

      <div className="flex flex-wrap gap-3">
        <Button>Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
        <Button disabled>Disabled</Button>
      </div>

      <div>
        <Button className="w-full bg-blue-600 hover:bg-blue-700">
          Override bằng className
        </Button>
      </div>
    </main>
  );
}