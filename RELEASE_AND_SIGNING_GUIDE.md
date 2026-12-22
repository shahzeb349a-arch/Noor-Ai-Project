# NOOR AI — Permanent Android Signing & First Production Release Guide

This project keeps `applicationId` permanently locked to **`com.noorai.app`**. Every future Android release **must** use the same permanent signing certificate and a strictly higher `versionCode` so users can upgrade in place without uninstalling or losing Quran progress, bookmarks, or settings.

> **Security Rule:** Never commit .jks / .keystore files, private keys, or passwords to Git, chat, screenshots, or source code.

## 1. Generate One Permanent Release Keystore

### Android phone / browser option

A browser-based generator that states key generation happens locally in the browser (not uploaded) is available here:
https://www.2140s.com/tools/android-keystore/

- Use **PKCS12** format, **RSA 4096**, alias **noor-release**, and validity **10000 days**.
- Set a strong password and save it securely before creating the file. With PKCS12, use the same password for the keystore and key password.
- Enter an owner name/organization in the certificate fields; these are certificate metadata, not app profile details.
- Generate and download the keystore file. Keep it private and make at least two secure backups.
- The generator says it works locally in the browser, but a trusted device/browser is still important; browser extensions or malware could access what you type. For highest assurance, use a trusted offline machine.

### Computer / JDK option

Install JDK 17 (or use Android Studio's bundled JDK `keytool`), then run:

```bash
keytool -genkeypair -v -keystore noor-ai-release.p12 -storetype PKCS12 -alias noor-release -keyalg RSA -keysize 4096 -validity 10000
```

Record the certificate SHA-256 fingerprint using:

```bash
keytool -list -v -keystore noor-ai-release.p12 -alias noor-release
```

## 2. Back Up the Keystore Safely

If you lose this keystore or its password, Android may permanently reject future in-place updates for `com.noorai.app`.

1. Keep the downloaded keystore in a private, secure location.
2. Keep the file and its alias/password in a reputable password manager or encrypted backup.
3. Make a second offline backup. Never put the key in this public GitHub repository, a public file link, chat, or screenshots.

## 3. Encode the Keystore to Base64 for GitHub Actions

The GitHub secret `NOOR_KEYSTORE_BASE64` needs the complete Base64 text of the keystore file, without line breaks. This is best done locally on a trusted computer using:

- Linux: `base64 -w 0 noor-ai-release.p12`
- macOS: `base64 -i noor-ai-release.p12`
- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("noor-ai-release.p12"))`

Do not upload the keystore to an untrusted online converter. On Android, use a trusted local file-to-Base64 utility only if it processes the file entirely on-device and does not send it to a server.

## 4. Add the Signing Secrets to GitHub Actions

Open **Repository → Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret Name | Value |
| --- | --- |
| `NOOR_KEYSTORE_BASE64` | Base64-encoded keystore file |
| `NOOR_KEYSTORE_PASSWORD` | Your permanent keystore password |
| `NOOR_KEY_ALIAS` | `noor-release` |
| `NOOR_KEY_PASSWORD` | Same password for PKCS12 |
| `NOOR_RELEASE_CERT_SHA256` | Public certificate SHA-256 fingerprint (recommended pinning guard) |

Never send these secret values to ChatGPT or put them in repository files.

## 5. GitHub Owner & Repository Values

- In GitHub Actions, owner and repo are populated automatically from repository metadata.
- Keep the repository public if users' phones must check and download APK updates from GitHub Releases without authentication.

## 6. First Production Release Checklist

- [ ] Permanent keystore generated and backed up.
- [ ] All five signing secrets added to GitHub Actions.
- [ ] Confirmed `applicationId = com.noorai.app`.
- [ ] First release uses `version_name = 1.0.0` and `version_code = 1`.
- [ ] Debug CI passes unit tests, lint, and APK build.
- [ ] Run **Actions → Android Production Release → Run workflow**.
- [ ] Verify release has signed APK, SHA-256 file, package ID, version code, and signing certificate fingerprint.
- [ ] Test install and then a higher-version update with the same key, ensuring Quran progress/bookmarks/settings remain.

## 7. Future Release Rules

Every subsequent release must keep `applicationId = com.noorai.app`, use the exact same keystore, and increment `versionCode` strictly (1 → 2 → 3...). NOOR AI remains free with no subscriptions or paywalls.
