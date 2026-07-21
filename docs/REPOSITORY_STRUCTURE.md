# Cấu trúc repository

## Mục tiêu

Cây thư mục phục vụ một ứng dụng Next.js + TypeScript theo modular monolith. UI, nghiệp vụ và truy cập dữ liệu được tách đủ rõ để kiểm thử và có thể trích API/mobile sau này, nhưng không tạo microservice quá sớm.

## Cây thư mục

```text
.
├── .github/
│   └── workflows/              # CI/CD khi bắt đầu có code
├── docs/
│   ├── adr/                    # Architecture Decision Records
│   ├── api/                    # OpenAPI và quy ước API
│   ├── architecture/           # ERD, sơ đồ module và data flow
│   ├── research/               # Evidence register, nguồn khoa học
│   ├── security/               # Threat model, privacy, runbook
│   └── ux/                     # User flow, wireframe, content rules
├── prisma/
│   ├── migrations/             # Migration do Prisma tạo
│   └── seed/                   # Seed catalog và dữ liệu development
├── public/
│   ├── icons/                  # Icon tĩnh
│   └── images/
│       ├── equipment/          # Ảnh thiết bị có license/provenance
│       └── exercises/          # Ảnh bài tập có license/provenance
├── scripts/                    # Script kiểm tra, import và bảo trì
├── src/
│   ├── app/                    # Next.js routes, layouts, route handlers
│   ├── components/
│   │   ├── layout/             # App shell và navigation
│   │   └── ui/                 # Component dùng chung, ít nghiệp vụ
│   ├── lib/                    # Tiện ích thuần, config và shared helpers
│   ├── modules/
│   │   ├── content/            # Nguồn khoa học và rule versions
│   │   ├── identity/           # Auth, session, consent, authorization
│   │   ├── insights/           # Trend và weekly insights
│   │   ├── nutrition/          # Food, recipe, diary, nutrient targets
│   │   ├── profile/            # Hồ sơ, mục tiêu, body measurements
│   │   └── training/           # Exercise, equipment, program, workout
│   ├── server/
│   │   ├── db/                 # Prisma client và transaction helpers
│   │   ├── observability/      # Logging, metrics, error tracking
│   │   └── security/           # Rate limit, audit, security helpers
│   └── styles/                 # Global styles và design tokens
└── tests/
    ├── e2e/                    # Luồng người dùng bằng Playwright
    ├── fixtures/               # Dữ liệu test ổn định
    ├── integration/            # DB, API, auth và adapter tests
    └── unit/                   # Công thức và domain rules
```

## Quy tắc phụ thuộc

1. `src/app` chỉ điều phối request/render; nghiệp vụ nằm trong `src/modules`.
2. Module không truy cập trực tiếp internals của module khác; dùng public service/type được export.
3. Database access đi qua repository/service của module và helpers trong `src/server/db`.
4. `src/components/ui` không phụ thuộc domain; component gắn nghiệp vụ đặt trong module tương ứng.
5. Ảnh equipment/exercise phải có license và provenance trước khi dùng production.
6. Migration đã chạy không được sửa lại; tạo migration mới.
7. Secret không commit. Chỉ `.env.example` chứa tên biến và giá trị giả.

## Cấu trúc bên trong một module

Không cần tạo toàn bộ file trước khi feature tồn tại. Khi bắt đầu một module, dùng cấu trúc sau ở mức vừa đủ:

```text
src/modules/training/
├── application/     # Use cases và orchestration
├── domain/          # Entity, value object, policy và rule thuần
├── infrastructure/  # Prisma repository, external adapters
├── presentation/    # Domain UI, schemas và route-facing mappers
├── index.ts         # Public API của module
└── README.md        # Boundary và quyết định riêng của module
```

Chỉ thêm layer khi có code thật; tránh tạo file trống chỉ để giống mẫu.

## Những thứ chưa tạo ở bước này

- Chưa scaffold Next.js hoặc cài dependency.
- Chưa tạo Prisma schema/migration.
- Chưa thêm workflow CI giả khi chưa biết package manager và command thật.
- Chưa tạo `.env.example` cho đến khi xác định các biến môi trường thực sự cần dùng.

Những phần này sẽ được thêm ở bước khởi tạo kỹ thuật để lịch sử Git phản ánh từng quyết định rõ ràng.
