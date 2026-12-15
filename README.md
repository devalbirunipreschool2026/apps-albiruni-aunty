<p align="center">
  <img src="assets/images/albiruni/images/assets/logoalbiruni.webp" alt="Al-Biruni Preschool" width="260" />
</p>

<p align="center">
  <img src="assets/images/albiruni/images/assets/albiruni/ba-albiruni.png" alt="Al-Biruni Preschool & Day Care" width="760" />
</p>

# APPS AL-BIRUNI AUNTY

Operational mobile application (`com.albiruni.guru`) for teachers (Aunty) at Al-Biruni Preschool & Day Care, built with Expo SDK 58, React Native 0.88, and Expo Router.

## Architecture

`albiruni-guru` follows a strict modular feature-first architecture backed by the `albiruni-core` REST API (`/api/v1/*`) using Laravel Sanctum bearer authentication:

- Thin route files in `src/app/` handle Expo Router navigation, stack headers, and tab layouts without business logic.
- Feature logic, validation schemas, TanStack Query hooks, and sub-components are strictly isolated under `src/features/` (`<= 250` lines per file).
- Cross-cutting HTTP clients, Zod environment validation, secure storage, biometric/media utilities, and tokenized Storybook Classroom UI primitives reside in `src/shared/`.

### Modules (`src/features/`)

| Module         | Scope & Responsibilities                                                                                             |
| :------------- | :------------------------------------------------------------------------------------------------------------------- |
| `auth`         | Sanctum login (`expected_role: guru`), password reset/change flows, session hydration, 30s background biometric lock |
| `attendance`   | Storybook Home dashboard, Aunty profile bottom sheet with biometric switch, daily check-in/out & 14-day history      |
| `daily-report` | Virtualized `FlashList` report feed, bottom-sheet period & student pickers, Zod + RHF drafting, photo compression    |
| `rapor`        | Semester digital report cards (`draft`/`final`), WHO growth & developmental metrics, Dompdf PDF download & sharing   |
| `lesson-plan`  | Active daily/weekly teaching plans filtered by day, activity materials, and target development inspection            |

### Shared Core (`src/shared/`)

| Layer     | Responsibilities                                                                                            |
| :-------- | :---------------------------------------------------------------------------------------------------------- |
| `api`     | Zod-validated `.env` access (`env.ts`), fetch HTTP client with 401 handler, domain types, `queryClient`     |
| `lib`     | `expo-local-authentication` + encrypted key storage, FCM push registration, image compression, PDFs         |
| `storage` | Encrypted Sanctum token persistence via `expo-secure-store` (with web fallback)                             |
| `ui`      | Design tokens (`palette.ts`, `tokens.ts`), `useResponsiveLayout`, `useAppTheme`, `SkyHeader`, `ScreenShell` |

## Stack

- Platform & Runtime: Expo `~58.1.3`, React `19.3.0`, React Native `0.88.2`, React Compiler enabled
- Navigation & Gestures: `expo-router` `~58.1.0`, `react-native-screens`, `react-native-gesture-handler`, `@gorhom/bottom-sheet` `^5.2.14`
- State, Lists & Forms: `@tanstack/react-query` `^5.108.7`, `@shopify/flash-list` `~2.3.2`, `react-hook-form` `^7.93.0`, `zod` `^4.6.7`
- Visuals & Typography: `@expo-google-fonts/fredoka`, `@expo-google-fonts/plus-jakarta-sans`, `lucide-react-native`, `expo-image`, `expo-linear-gradient`, `react-native-svg`, `react-native-reanimated`, `expo-haptics`, `sonner-native`
- Quality & Testing: TypeScript `~6.0.3` (`strict: true`), ESLint `^9.0.0` (`eslint-config-expo`), Jest `~30.5.2` (`jest-expo`), `@testing-library/react-native`

## Local Development

### Prerequisites

- Node.js 22+ and npm
- Android Studio / Android SDK (for local emulator or `npx.cmd expo run:android`) or iOS Xcode on macOS
- Running `albiruni-core` API backend accessible over HTTPS or local LAN

### Setup

Install dependencies and configure environment variables:

```bash
npm install
cp .env.example .env
```

Fill in the required variables in `.env`:

```ini
EXPO_PUBLIC_API_BASE_URL=https://api.example.com/api/v1
EXPO_PUBLIC_S3_MEDIA_BASE_URL=https://storage.example.com/albiruni-media
```

Start the Expo Metro dev server or launch the native Android dev build:

```bash
npx.cmd expo start
npx.cmd expo run:android
```

## Verification

Run unit tests, TypeScript checks, Expo ESLint, Android production bundle export verification, and workspace hygiene checks in PowerShell:

```powershell
npm.cmd test
npx.cmd tsc --noEmit
npx.cmd expo lint
npx.cmd expo export --platform android --output-dir dist-verify
C:\laragon\bin\php\php-8.4\php.exe .agents\scripts\audit.php
```

Clean up `dist-verify/` after bundle verification (`Remove-Item -Recurse -Force -ErrorAction SilentlyContinue "dist-verify"`).

## Security, Biometrics & Push Notifications

- **Token & Biometric Lock**: Auth tokens are stored in `expo-secure-store`. Devices with enrolled Fingerprint or Face ID support 30-second background lock via `expo-local-authentication` and backend enrollment/revocation endpoints (`/auth/biometric/*`).
- **Push Notifications**: Registers Android/iOS push tokens via `expo-notifications` with Android notification channels and permission handling. Firebase `google-services.json` and keystore credentials belong in `credentials/` (excluded from Git via `.gitignore`).
- **Environment Files**: `.env`, `.env.production`, and `.env*.local` are gitignored. Never commit credentials or environment secrets.

## Safe Area & Edge-to-Edge Compliance

- Android edge-to-edge rendering (`"edgeToEdgeEnabled": true` in `app.json`) is enabled consistently across OS versions.
- All screens (`ScreenShell`, `SkyHeader`), bottom tabs (`useSafeAreaInsets`), `@gorhom/bottom-sheet` modals (`topInset` + `insets.bottom`), and top `Toaster` notifications apply safe-area insets dynamically without double top padding.

## Builds & Releases (CNG / EAS)

Native `android/` and `ios/` directories are generated on demand via Expo Continuous Native Generation (CNG) from [app.json](app.json):

```bash
npx.cmd expo prebuild --platform android
npx.cmd eas-cli@latest build --platform android
```

## Repository Layout

```text
assets/                 App icons, splash screens, Al-Biruni illustrations, and fonts
src/app/                Thin Expo Router screens and stack/tab navigators
src/features/           Modular feature modules (auth, attendance, daily-report, rapor, lesson-plan)
src/shared/             API client, env schema, storage, utilities, and UI design tokens/components
test/                   Jest unit tests organized to mirror src/ (shared/* and features/*)
app.json                Expo SDK 58 configuration, permissions, plugins, and edge-to-edge settings
jest.config.js          Jest + jest-expo configuration
tsconfig.json           Strict TypeScript config with @/* path aliases
```
