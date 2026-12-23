import { Input, inputVariants } from "@/components/ui/input";

export default function Lesson02Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-xl font-bold">Demo Input Variants</h1>

      <Input placeholder="Default md" />
      <Input variant="error" size="sm" placeholder="Error sm" />

      {/* Mượn style từ inputVariants sang thẻ textarea */}
      <textarea
        className={inputVariants({ variant: "default", size: "lg" })}
        placeholder="Mượn style bằng inputVariants()"
      />
    </main>
  );
}