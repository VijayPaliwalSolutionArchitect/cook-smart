# CookSmart — App Store & Play Store Release Checklist

## 1. App Configuration (`app.json` / `app.config.ts`)
- [ ] Unique bundle identifier (`com.cooksmart.app`) for both iOS (`ios.bundleIdentifier`) and Android (`android.package`).
- [ ] Semantic version (`1.0.0`) and incrementing `buildNumber` (iOS) / `versionCode` (Android).
- [ ] App icon (`1024×1024` PNG, no transparency for iOS), adaptive Android icon, and dark-mode splash screen (`#121212` background).

## 2. EAS Build & Submission (`eas.json`)
- [ ] Configure `development`, `preview` (internal distribution / TestFlight), and `production` profiles in `eas.json`.
- [ ] Store `EXPO_PUBLIC_GEMINI_API_KEY` as an EAS Environment Secret (never committed to git).
- [ ] Run `npx expo-doctor` and `eas build --platform all --profile preview` to verify native builds before production.

## 3. Privacy, Legal & Store Metadata
- [ ] Publish Privacy Policy URL covering ingredient prompts sent to Gemini AI and local-only storage.
- [ ] Complete Apple App Privacy & Google Play Data Safety declarations.
- [ ] Prepare store screenshots (`6.7"` iPhone, `5.5"` iPhone, Android phone), short description, keywords, and support URL.
- [ ] Verify demo/review notes for App Review (explain that no login is required for MVP).
