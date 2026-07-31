# Cấu trúc repository

## Mục tiêu

Repository là TypeScript monorepo mobile-first: React Native/Expo cho iOS và Android, Next.js cho web/admin/API entrypoints, PostgreSQL/Prisma cho dữ liệu. Backend vẫn là modular monolith để giữ MVP đơn giản và dễ kiểm thử.

## Cây thư mục mục tiêu

```text
.
├── .github/workflows/             # CI/CD
├── apps/
│   ├── mobile/                    # React Native + Expo
│   │   ├── app/                   # Expo Router routes/layouts
│   │   ├── assets/                # Icons và ảnh có provenance
│   │   └── src/
│   │       ├── components/        # Native UI dùng chung trong app
│   │       ├── features/          # Nutrition, training, profile...
│   │       └── lib/               # Mobile adapters và helpers
│   └── web/                       # Next.js
│       ├── public/                # Web static assets
│       └── src/
│           ├── app/               # Pages, layouts, route handlers
│           ├── components/        # Web UI
│           ├── features/          # Web feature composition
│           └── lib/               # Web/server adapters
├── packages/
│   ├── api/src/modules/           # Modular-monolith application services
│   │   ├── content/
│   │   ├── identity/
│   │   ├── insights/
│   │   ├── nutrition/
│   │   ├── profile/
│   │   └── training/
│   ├── config/                    # Shared TypeScript/lint config
│   ├── database/
│   │   ├── prisma/                # Schema, migrations và seed
│   │   └── src/                   # Prisma client/repositories
│   ├── design-tokens/src/         # Color, spacing, typography primitives
│   └── shared/src/
│       ├── contracts/             # API request/response contracts
│       ├── domain/                # Types và logic thuần dùng chung
│       └── validation/            # Shared schemas
├── docs/
│   ├── adr/                       # Architecture Decision Records
│   ├── api/                       # OpenAPI và quy ước API
│   ├── architecture/              # ERD, module/data-flow diagrams
│   ├── research/                  # Evidence register
│   ├── security/                  # Threat model, privacy, runbook
│   └── ux/                        # User flow, wireframe, content rules
├── scripts/                       # Import, maintenance và checks
└── tests/
    ├── e2e/                       # Cross-app critical journeys
    ├── fixtures/
    ├── integration/
    └── unit/
```

## Ranh giới và phụ thuộc

1. `apps/mobile` và `apps/web` là presentation/composition; không chứa database access.
2. Cả hai app dùng contracts/validation từ `packages/shared`.
3. HTTP entrypoints trong Next.js gọi public services từ `packages/api`.
4. Chỉ `packages/database` biết Prisma; mobile tuyệt đối không kết nối trực tiếp PostgreSQL.
5. Module trong `packages/api` không truy cập internals của module khác; dùng public exports.
6. UI native và web được tách; chỉ chia sẻ design tokens và logic không phụ thuộc platform.
7. Ảnh equipment/exercise phải có license và provenance trước production.
8. Migration đã chạy không sửa lại; luôn tạo migration mới.
9. Secret, mobile signing key và service credentials không commit.

## Cấu trúc bên trong module API

```text
packages/api/src/modules/training/
├── application/     # Use cases và orchestration
├── domain/          # Entity, value object, policy và rule thuần
├── infrastructure/  # Repository implementations và external adapters
├── index.ts         # Public API của module
└── README.md        # Boundary và quyết định riêng của module
```

Chỉ thêm layer khi có code thật; tránh tạo file trống chỉ để giống mẫu.

## Trạng thái triển khai 2026-07-31

- Expo SDK 57, Next.js, pnpm/Turborepo, Prisma/PostgreSQL và CI đã được scaffold bằng code thật.
- Mobile đang chứa phần lớn composition của MVP; `packages/shared` giữ contract và logic thuần cho nutrition.
- API route hiện đặt trong `apps/web`; `packages/api` mới có health service, chưa đạt cấu trúc module mục tiêu ở trên.
- User data hiện đồng bộ bằng snapshot JSON đã validate schema, nhưng vẫn là last-write-wins và chưa có conflict/version protocol.
- Các thư mục `tests/integration`, `tests/e2e`, security runbook và OpenAPI vẫn là cấu trúc mục tiêu chưa hoàn tất.
