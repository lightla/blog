```text
DECISION 1 — typescript-config DÙNG CHUNG, eslint TÁCH RIÊNG

1. Tại sao dùng chung packages/typescript-config/?
   - Phần lớn rule TS thuần về kiểu dữ liệu, không phụ thuộc framework:
     strict, noUncheckedIndexedAccess, isolatedModules, skipLibCheck.
   - BE (NestJS), FE (Next.js), và @repo/shared cần chung 1 chuẩn type safety.
   - Chỗ nào khác (Nest: emitDecoratorMetadata | Next: jsx) chỉ extends
     base.json rồi ghi đè vài dòng ngay trong tsconfig.json của app đó.

2. Tại sao tạm thời để eslint riêng từng app?
   - ESLint gắn chặt với runtime & framework:
     • apps/api (NestJS) : Node.js, decorator, DI, không có DOM/React.
     • apps/web (Next.js): React Hooks, JSX, App Router, next/image.
   - Dùng chung 1 cục ngay từ đầu dễ xung đột rule & kéo plugin thừa.
   - Bản packages/eslint-config của create-turbo cũ không khớp nên đã xoá.

3. Khi nào gom lại?
   - Khi cả apps/api và apps/web đã có code ổn định, nếu thấy rule lặp lại
     (vd: no-unused-vars, boundary import) thì tạo lại packages/eslint-config
     tách preset rõ ràng: base.js, nestjs.js, nextjs.js.
```
