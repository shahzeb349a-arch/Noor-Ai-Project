# NOOR AI — Permanent Android Signing & First Production Release Guide

This project keeps `applicationId` permanently locked to **`com.noorai.app`**. Every future Android release **must** use the same permanent signing certificate and a strictly higher `versionCode` so users can upgrade in place without uninstalling or losing Quran progress, bookmarks, or settings.

> **Security Rule:** Never commit `.jks` / `.keystore` files, private keys, or passwords to Git, chat, screenshots, or source code.

---

## 1. Generate One Permanent Release Keystore (Local Machine Only)

Install **JDK 17** (or use Android Studio's bundled JDK `keytool`), then run this command on your own secure computer:

```bash
keytool -genkeypair \
  -v \
  -keystore noor-ai-release.jks \
  -storetype PKCS12 \
  -alias noor-release \
  -keyalg RSA \
  -keysize 4096 \
  -validity 10000
```

- Enter a strong **keystore password** when prompted (do **not** pass it on the command line so it stays out of shell history).
- Enter a **key password** (with PKCS12, using the same strong password as the keystore is standard).
- Record your certificate's **SHA-256 fingerprint** (safe to store publicly — it is NOT a secret):

```bash
keytool -list -v -keystore noor-ai-release.jks -alias noor-release
```

Copy the `SHA256:` line (without colons if you prefer; CI strips colons automatically).

---

## 2. Back Up the Keystore Safely (3-2-1 Rule)

If you lose this keystore or its password, Android will permanently reject future in-place updates for `com.noorai.app` users.

1. **Primary copy:** Encrypted password manager attachment (e.g., 1Password / Bitwarden) along with the alias, keystore password, key password, and SHA-256 fingerprint.
2. **Offline copy:** Encrypted USB drive stored in a safe physical location.
3. **Secondary encrypted copy:** Separate private backup (never a public cloud link or Git repository).
4. Test restoring the backup once by running `keytool -list -keystore <restored-file> -alias noor-release`.

---

## 3. Encode the Keystore to Base64 for GitHub Actions

Do **not** save the base64 output inside the repository folder. Copy it directly to your clipboard:

- **Linux:** `base64 -w 0 noor-ai-release.jks | xclip -selection clipboard` (or print in a temporary terminal and clear it afterwards)
- **macOS:** `base64 -i noor-ai-release.jks | pbcopy`
- **Windows (PowerShell):** `[Convert]::ToBase64String([IO.File]::ReadAllBytes("noor-ai-release.jks")) | Set-Clipboard`

---

## 4. Add the Signing Secrets to GitHub Actions

Push this repository to GitHub, then open:
**Repository → Settings → Secrets and variables → Actions → New repository secret**

Add these **four required secrets**:

| Secret Name | Value |
| --- | --- |
| `NOOR_KEYSTORE_BASE64` | Base64-encoded contents of `noor-ai-release.jks` |
| `NOOR_KEYSTORE_PASSWORD` | Your permanent keystore password |
| `NOOR_KEY_ALIAS` | `noor-release` (or the alias you chose) |
| `NOOR_KEY_PASSWORD` | Your permanent key password |

Recommended **fifth secret** (pinning guard — prevents accidental keystore swaps):

| Secret Name | Value |
| --- | --- |
| `NOOR_RELEASE_CERT_SHA256` | Public SHA-256 fingerprint from `keytool -list -v` |

---

## 5. GitHub Owner & Repository Values

- In **GitHub Actions** (`android-ci.yml` and `android-release.yml`), `UPDATE_GITHUB_OWNER` and `UPDATE_GITHUB_REPO` are populated **automatically** from `${{ github.repository_owner }}` and `${{ github.event.repository.name }}` once pushed to GitHub.
- For **local Android Studio release builds**, pass them via command line or your user-level `~/.gradle/gradle.properties`:
  ```properties
  noorGithubOwner=YOUR_GITHUB_USERNAME_OR_ORG
  noorGithubRepo=YOUR_REPOSITORY_NAME
  ```
- Keep the repository **public** if you want users' phones to check and download APK updates from GitHub Releases without authentication.

---

## 6. First Production Release Checklist

- [ ] Repository pushed to GitHub (public repo if distributing APKs directly via GitHub Releases).
- [ ] Permanent keystore generated locally (`noor-ai-release.jks`, RSA 4096, PKCS12).
- [ ] Keystore + alias + passwords backed up using the 3-2-1 rule and tested.
- [ ] All 4 required secrets (`NOOR_KEYSTORE_BASE64`, `NOOR_KEYSTORE_PASSWORD`, `NOOR_KEY_ALIAS`, `NOOR_KEY_PASSWORD`) added in GitHub Actions.
- [ ] Recommended guard secret `NOOR_RELEASE_CERT_SHA256` added in GitHub Actions.
- [ ] Confirmed `applicationId` is `com.noorai.app`.
- [ ] Confirmed `versionCode` is `1` for the first release (`2`, `3`, ... for every future release — never reused or lowered).
- [ ] Debug CI workflow (`Android APK & Verification CI`) passes `testDebugUnitTest`, `lintDebug`, and `assembleDebug`.
- [ ] Trigger **Actions → Android Production Release → Run workflow** with `version_name = 1.0.0`, `version_code = 1`, and release notes (or push tag `v1.0.0`).
- [ ] Verify the published GitHub Release contains:
  - `noor-ai-1.0.0-release.apk`
  - `noor-ai-1.0.0-release.apk.sha256`
  - Release notes containing `Package ID: com.noorai.app`, `VersionCode: 1`, `SHA256: ...`, and `Signing Certificate SHA-256: ...`.
- [ ] Install `v1.0.0` on a test Android phone (API 26+), open **Settings → Update Center**, confirm current version is `1.0.0 (1)` and **Check for Updates** reports up to date.
- [ ] For the first upgrade test, publish `v1.0.1` (`version_code = 2`) signed with the **same keystore**, then verify in-app download, progress bar, SHA-256/certificate verification, official Android installer prompt, cancellation safety, and preserved Quran progress/bookmarks/settings.

---

## 7. Future Release Rules

Every subsequent release **must**:
1. Keep `applicationId = "com.noorai.app"`.
2. Sign with the **exact same** `noor-ai-release.jks` (verified automatically by `NOOR_RELEASE_CERT_SHA256`).
3. Increment `versionCode` strictly (`1 → 2 → 3 → ...`) — CI automatically rejects `versionCode <= previous`.
4. Increment `versionName` cleanly (`1.0.0 → 1.0.1 → 1.1.0 → ...`) so the Update Center detects it as newer.
5. Keep NOOR AI 100% free with no subscriptions, paywalls, or paid update services.
