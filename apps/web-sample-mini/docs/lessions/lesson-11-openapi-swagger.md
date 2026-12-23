# Bài 11: Tài Liệu API OpenAPI 3.1 & Swagger UI

## Mục tiêu

- Tạo endpoint `GET /api/openapi` trả về đặc tả OpenAPI 3.1 JSON khớp với schema `createPostSchema` ở Bài 10.
- Dựng trang `/docs` hiển thị Swagger UI gọn nhẹ, không cần cài thêm package nặng (dùng Swagger UI từ CDN).

> **Lý do chọn Swagger UI CDN:** Tránh lỗi peer-dependency / SSR mismatch hay gặp với `swagger-ui-react` trên React 19 & Next.js App Router, đồng thời vẫn có giao diện Swagger UI đầy đủ để **Try it out** trực tiếp trên `/api/posts`.

---

## Bước 1: Tạo OpenAPI Spec Route tại `apps/web-sample-mini/src/app/api/openapi/route.ts`

```ts
import { NextResponse } from "next/server";

const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "web-sample-mini API",
    version: "1.0.0",
    description: "Tài liệu API demo cho Bài 10 (Zod) & Bài 11 (OpenAPI).",
  },
  paths: {
    "/api/posts": {
      get: {
        summary: "Lấy danh sách bài viết",
        responses: {
          "200": {
            description: "Thành công",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/PostItem" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        summary: "Tạo bài viết mới (validate bằng Zod)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreatePostInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "Tạo thành công",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PostItem" },
              },
            },
          },
          "400": {
            description: "Dữ liệu không hợp lệ",
          },
        },
      },
    },
  },
  components: {
    schemas: {
      CreatePostInput: {
        type: "object",
        required: ["title", "content"],
        properties: {
          title: {
            type: "string",
            minLength: 3,
            maxLength: 100,
            example: "Học Next.js App Router",
          },
          content: {
            type: "string",
            minLength: 10,
            maxLength: 1000,
            example: "Nội dung ví dụ cho API tạo bài viết với Zod.",
          },
        },
      },
      PostItem: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          content: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiSpec);
}
```

---

## Bước 2: Tạo trang Swagger UI tại `apps/web-sample-mini/src/app/docs/page.tsx`

```tsx
"use client";

import Script from "next/script";

declare global {
  interface Window {
    SwaggerUIBundle?: (config: { url: string; dom_id: string }) => void;
  }
}

export default function ApiDocsPage() {
  return (
    <main className="min-h-screen bg-white">
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />
      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={() => {
          window.SwaggerUIBundle?.({
            url: "/api/openapi",
            dom_id: "#swagger-ui",
          });
        }}
      />
      <div id="swagger-ui" />
    </main>
  );
}
```

---

## Bước 3: Kiểm tra

1. Mở `http://localhost:3001/api/openapi` để xác nhận JSON OpenAPI 3.1 trả về hợp lệ.
2. Mở `http://localhost:3001/docs` để xem giao diện Swagger UI.
3. Mở endpoint `POST /api/posts`, bấm **Try it out** → **Execute** để test tạo bài viết ngay trên trình duyệt.
