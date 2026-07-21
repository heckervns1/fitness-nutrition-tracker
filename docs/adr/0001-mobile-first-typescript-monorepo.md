# ADR 0001: Mobile-first TypeScript monorepo

- Status: Accepted
- Date: 2026-07-22

## Context

Sản phẩm cần chạy trên iOS và Android, đồng thời có phiên bản web và trang quản trị. Dinh dưỡng, unit conversion, API contracts và quy tắc lịch tập phải nhất quán giữa các nền tảng.

## Decision

- Dùng TypeScript làm ngôn ngữ chính.
- Dùng React Native + Expo cho ứng dụng iOS/Android.
- Dùng Next.js cho web, admin và HTTP/API entrypoints.
- Dùng PostgreSQL + Prisma cho dữ liệu.
- Tổ chức code theo monorepo gồm `apps/mobile`, `apps/web` và các package dùng chung.
- Giữ backend là modular monolith; không tạo microservice trong MVP.
- Chỉ chia sẻ domain types, contracts, validation, application logic và design tokens. UI component được triển khai theo từng platform khi hành vi khác nhau.

## Consequences

### Tích cực

- Một ngôn ngữ xuyên suốt hệ thống.
- Một codebase mobile có thể build cho cả App Store và Google Play.
- Giảm lặp logic calories, kg/lb, validation và API contracts.
- Có thể tách backend deployment sau này mà không đổi domain contracts.

### Chi phí và giới hạn

- Monorepo cần tooling và CI phức tạp hơn một app đơn.
- App Store cần tài khoản Apple Developer và quy trình review; Google Play cần Play Console.
- Một số native integration như Apple Health/Health Connect có thể cần development build hoặc native module, không chỉ Expo Go.
- Không giả định UI web và native có thể chia sẻ hoàn toàn.

## Guardrails

- Mobile/web không import trực tiếp Prisma.
- Secret và signing credential không được commit.
- EAS profiles và environment phải tách development/preview/production.
- API contract thay đổi phải có version/migration plan cho app mobile cũ.
