# FitTrack VN Mobile

Ứng dụng chính viết bằng Expo SDK 57, React Native và Expo Router.

```bash
cp .env.example .env
pnpm --filter @fittrack/mobile start
```

`EXPO_PUBLIC_API_URL` phải trỏ tới Next.js API. `127.0.0.1` dùng được trên web/iOS Simulator; thiết bị thật phải dùng IP LAN của máy chạy API.

Lệnh kiểm tra riêng:

```bash
pnpm --filter @fittrack/mobile lint
pnpm --filter @fittrack/mobile typecheck
pnpm --filter @fittrack/mobile build
```

Web export chỉ là một cổng kiểm tra nhanh. Trước beta vẫn phải chạy development build trên iOS và Android thật/emulator.
