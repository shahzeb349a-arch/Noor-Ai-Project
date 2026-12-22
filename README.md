# NOOR AI (نور)

NOOR AI is a 100% free, offline-capable Islamic educational companion with both a **Web app** (React + TypeScript + Vite) and a native **Android app** (Kotlin + Jetpack Compose). It includes no subscriptions, paywalls, or paid Quran features.

## Key Features

- **Complete Holy Quran (Indo-Pak Script):** All 114 Surahs and 6,236 Ayahs using the bundled `DigitalKhatt IndoPak` font and local JSON dataset, with Surah/Ayah navigation, traditional 13-line Mushaf page view, continuous reading, and optional Urdu, English, and Arabic translations.
- **Worldwide Prayer Times:** Automatic browser/device geolocation detection with reverse geocoding, offline astronomical prayer calculations, DST/timezone/midnight handling, calculation method selection, and manual country/city selection.
- **Multilingual RTL Support:** English (`en`), Urdu (`ur`), and Arabic (`ar`) localization with right-to-left layout support.
- **In-App Update Center:**
  - **Android:** Checks HTTPS GitHub Releases, displays release notes and download progress, verifies SHA-256 digest and signing certificate/package compatibility, and opens Android's official package installer (no silent install).
  - **Web:** Checks `/version.json` and reloads cleanly to the latest deployed build without APK downloads.
- **Permanent Android Package ID:** `com.noorai.app` (locked for seamless in-place updates).

---

## Repository Structure

```text
.
├── .github/workflows/
│   ├── android-ci.yml         # Debug build, lint, and unit tests on GitHub Actions
│   └── android-release.yml    # Signed production release APK & SHA-256 publishing
├── .env.example               # Placeholder environment variable template (no secrets)
├── .gitignore                 # Excludes build outputs, local files, and keystores
├── RELEASE_AND_SIGNING_GUIDE.md
├── android/                   # Native Android Kotlin / Jetpack Compose project
│   ├── app/
│   │   ├── build.gradle.kts
│   │   ├── proguard-rules.pro
│   │   └── src/
│   │       ├── main/
│   │       │   ├── assets/quran/quran_complete.json
│   │       │   ├── java/com/noorai/app/...
│   │       │   └── res/font/digitalkhatt_indopak.otf
│   │       └── test/java/com/noorai/app/...
│   ├── gradle/
│   │   ├── libs.versions.toml
│   │   └── wrapper/gradle-wrapper.properties
│   ├── build.gradle.kts
│   ├── gradle.properties
│   └── settings.gradle.kts
├── public/
│   ├── data/quran_complete.json
│   ├── fonts/DigitalKhattIndoPak.otf
│   └── version.json           # Web app version manifest
├── src/                       # Web React + TypeScript + Vite source code
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Web App — Setup & Build

**Prerequisites:** Node.js 20+ (or Bun).

1. Install dependencies:
   ```bash
   npm install
   ```
2. (Optional) Copy `.env.example` to `.env` if you configure local environment variables. Do **not** commit `.env` or any real API keys.
3. Run the development server (port 3000):
   ```bash
   npm run dev
   ```
4. Run type-checking and unit tests:
   ```bash
   npm run lint
   npx tsx --test src/core/data/*.test.ts
   ```
5. Build for production:
   ```bash
   npm run build
   ```
   The production output is generated in `dist/`. You can preview it locally with `npm run preview`.

---

## Android App — Setup & Build

**Prerequisites:**
- Android Studio (Ladybug or newer)
- **JDK 17**
- **Android SDK Platform 35** (`compileSdk = 35`, `targetSdk = 35`, `minSdk = 26`)
- Gradle **8.10.2** (configured in `android/gradle/wrapper/gradle-wrapper.properties`)

1. Open Android Studio and choose **Open** → select the `<repo>/android` directory.
2. Let Gradle sync. If you prefer using `./gradlew` from the command line, generate the wrapper scripts once locally:
   ```bash
   cd android
   gradle wrapper --gradle-version 8.10.2
   ```
3. Run unit tests, Lint, and build the debug APK:
   ```bash
   ./gradlew testDebugUnitTest lintDebug assembleDebug
   ```
   (Or run `gradle testDebugUnitTest lintDebug assembleDebug` if using a system Gradle 8.10.2 installation.)
4. The debug APK will be written to `android/app/build/outputs/apk/debug/app-debug.apk`.
5. To point local debug/release builds at your GitHub repository for the Update Center, pass:
   ```bash
   ./gradlew assembleDebug -PnoorGithubOwner=YOUR_GITHUB_USERNAME -PnoorGithubRepo=YOUR_REPO_NAME
   ```
   On GitHub Actions, both values are filled automatically from repository metadata.

---

## Migrating to GitHub & Setting Up Releases

1. Create a new repository on GitHub (keep it **public** if you want the Android Update Center to check and download APK releases without authentication).
2. Extract this archive and push all files (including the hidden `.github/`, `.gitignore`, and `.env.example` files) to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial NOOR AI migration"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. Confirm the **Android APK & Verification CI** workflow runs under the **Actions** tab.
4. Before publishing any production APK, follow **`RELEASE_AND_SIGNING_GUIDE.md`** step by step to:
   - Generate and back up one permanent release keystore locally (never committed to Git).
   - Add the four required signing secrets (`NOOR_KEYSTORE_BASE64`, `NOOR_KEYSTORE_PASSWORD`, `NOOR_KEY_ALIAS`, `NOOR_KEY_PASSWORD`) and recommended pinning guard (`NOOR_RELEASE_CERT_SHA256`) in GitHub Actions.
   - Trigger the **Android Production Release** workflow with strictly increasing `versionCode` values.

---

## Security & Archive Notes

- No passwords, API keys, private signing keys, keystores, or production APKs are included in this repository.
- `.gitignore` excludes `node_modules/`, `dist/`, local Gradle caches, IDE files, `.env` files, and `*.jks` / `*.keystore` files.
- Always keep your permanent signing keystore backed up securely outside the repository so future updates remain installable over `com.noorai.app`.
