import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Next.js App Router</Badge>
          <Badge variant="secondary">Tailwind CSS v4</Badge>
          <Badge variant="outline">shadcn/ui</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Sang.dev
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Đã khởi tạo xong nền tảng Tailwind CSS v4 và shadcn/ui cho{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">
            @repo/web
          </code>
          .
        </p>
      </div>

      <Separator className="my-8" />

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Button &amp; Badge</CardTitle>
            <CardDescription>
              Các variant cơ bản của shadcn/ui đã sẵn sàng.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </CardContent>
          <CardFooter className="gap-2 text-xs text-muted-foreground">
            <Badge variant="default">Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Form Inputs</CardTitle>
            <CardDescription>
              Input và Textarea theo theme token Light/Dark.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Tiêu đề bài viết..." />
            <Textarea placeholder="Nội dung ngắn..." rows={3} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
