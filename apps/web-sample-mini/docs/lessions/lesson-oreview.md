# Lộ Trình Học Next.js App Router (`web-sample-mini`)

Bộ bài học này tách nhỏ toàn bộ kiến thức từ `apps/web-sample` và mở rộng thực chiến thành **11 bài tiến triển từ dễ đến nâng cao**. Mỗi bài đều có đường dẫn file đích cụ thể trong `apps/web-sample-mini`, code hoàn chỉnh để copy-paste, giải thích ngắn gọn bằng tiếng Việt và cách kiểm tra.

## Chuẩn bị

App thực hành đã được dựng sẵn tại `apps/web-sample-mini` (chạy port `3001` để không đụng `apps/web` ở port `3000`):

```bash
pnpm --filter @repo/web-sample-mini dev
```

Mở trình duyệt tại `http://localhost:3001`.

## Danh sách bài học

| # | Bài học | Chủ đề chính | Nguồn tham khảo (`apps/web-sample`) |
| --- | --- | --- | --- |
| 01 | [lesson-01-basic-typescript.md](./lesson-01-basic-typescript.md) | Kiểu cơ bản, `type`, function, union type, `export` / `export default` | `basic-typescript.tsx` |
| 02 | [lesson-02-input-variant.md](./lesson-02-input-variant.md) | Tạo component UI có variant bằng `cva`, `VariantProps` và `cn` | `input-variant.tsx` |
| 03 | [lesson-03-app-routing.md](./lesson-03-app-routing.md) | App Router: `(route-group)`, `layout`, `template`, `[slug]`, `params`, `searchParams` | `app-routing.tsx` |
| 04 | [lesson-04-lifecycle.md](./lesson-04-lifecycle.md) | Vòng đời request: `middleware`, `layout`, `loading`, `error`, `page` | `lifecycle.tsx` |
| 05 | [lesson-05-server-vs-client.md](./lesson-05-server-vs-client.md) | Server Component vs Client Component, pattern `children`, đọc `window` an toàn | `server-vs-client.tsx` |
| 06 | [lesson-06-data-fetching.md](./lesson-06-data-fetching.md) | Caching (`force-cache`, `no-store`, `revalidate`), `loading.tsx`, `error.tsx`, `not-found.tsx` | `data-fetching.tsx` |
| 07 | [lesson-07-next-themes.md](./lesson-07-next-themes.md) | Dark mode & đa theme (`light`, `dark`, `sepia`) với `next-themes` + Tailwind v4 `@theme inline` | `next-themes.tsx` |
| 08 | [lesson-08-template-effect.md](./lesson-08-template-effect.md) | `template.tsx` vs `layout.tsx`, hiệu ứng fade-in & tuyết rơi nhẹ mỗi lần chuyển route | Mở rộng App Router |
| 09 | [lesson-09-shadcn-button-variants.md](./lesson-09-shadcn-button-variants.md) | Pattern `shadcn/ui` chuẩn: `cn` (`clsx` + `tailwind-merge`), `cva`, `Button` variants | Mở rộng UI |
| 10 | [lesson-10-zod-validation.md](./lesson-10-zod-validation.md) | Schema dùng chung với `zod`, API Route `GET`/`POST` (`safeParse`) và client form | Mở rộng Validation |
| 10.1 | [lesson-10.1-zod-react-hook-form.md](./lesson-10.1-zod-react-hook-form.md) | Kết hợp `zod` + `react-hook-form` (`zodResolver`, `Controller`, `refine`/`superRefine`, `setError`) | Mở rộng Validation |
| 10.2 | [lesson-10.2-compare-form-approaches.md](./lesson-10.2-compare-form-approaches.md) | So sánh 3 cách làm form (`useState` + `safeParse` vs `useForm` vs `FormProvider` + component tự bọc) & phân biệt `shadcn/ui` | Mở rộng Validation |
| 11 | [lesson-11-openapi-swagger.md](./lesson-11-openapi-swagger.md) | Đặc tả OpenAPI 3.1 tại `/api/openapi` và Swagger UI tại `/docs` | Mở rộng API Docs |

## Cách học hiệu quả

1. Làm tuần tự từ **Bài 01 → Bài 11**.
2. Mỗi bài tạo đúng file theo đường dẫn ghi ở đầu bài trong `apps/web-sample-mini`.
3. Lưu file, mở đúng URL hướng dẫn và kiểm tra kết quả trên trình duyệt.
4. Khi hoàn tất một bài, bạn có thể chạy `pnpm --filter @repo/web-sample-mini check-types` để chắc chắn không có lỗi TypeScript.
