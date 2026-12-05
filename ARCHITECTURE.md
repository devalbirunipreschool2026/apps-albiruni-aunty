# ARCHITECTURE.md - Al-Biruni Guru (Expo SDK 58)

## 1. Authentication & Secure Storage
- Authenticate via Email + Password against `POST /api/v1/auth/token` (including mandatory first-time password reset flow).
- Persist the Laravel Sanctum `role:guru` Bearer token inside `expo-secure-store`.
- Register native FCM push notification tokens via `POST /api/v1/device-tokens`.

## 2. Feature Module Structure
- `src/app/`: Thin Expo Router screens only (`_layout.tsx`, route entrypoints).
- `src/features/auth/`: Login, forgot/reset password, and session hydration.
- `src/features/attendance/`: Teacher check-in and check-out workflows.
- `src/features/daily-report/`: Student list scoped by Guru Utama or Guru Pendamping (`guru_utama_id`), restricted to active students checked in today without a report. Meal choices auto-populate from active `menu_mingguan`. Activity photos must be resized and compressed client-side before upload to S3. Finalize action must be disabled once the student has checked out (`sudah_checkout`), deferring to Admin late-send.
- `src/features/rapor/`: Semester Digital Rapor input (WHO growth measurements, `BB/MB/BSH/BSB` indicators, and template-assisted closing narratives).
- `src/features/lesson-plan/`: Daily and weekly `rencana_pembelajaran` viewer.
- `src/shared/`: Typed API client (`src/shared/api/`), secure token storage (`src/shared/storage/`), and shared accessible UI primitives (`src/shared/ui/`).

## 3. Local Release APK & OTA Update Strategy
- Use Expo Development Build (`expo-dev-client`) only for local development.
- Generate distributable signed Android release APKs (`com.albiruni.guru`) locally on Windows via Continuous Native Generation: `npx.cmd expo prebuild --platform android` followed by `.\gradlew.bat assembleRelease` inside `android/`.
- Configure `expo-updates` with `runtimeVersion` policy `appVersion` to ship JavaScript and asset OTA updates without rebuilding native binaries unless native dependencies change.
