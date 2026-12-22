package com.noorai.app.core.data

import android.content.Context
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.noorai.app.core.model.SemanticVersion
import com.noorai.app.core.model.UpdateErrorKind
import com.noorai.app.core.model.UpdateReleaseInfo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.SocketTimeoutException
import java.net.URI
import java.net.URL
import java.net.UnknownHostException
import java.security.MessageDigest
import javax.net.ssl.SSLException

sealed interface UpdateCheckResult {
    data object Unconfigured : UpdateCheckResult
    data class UpToDate(val latestVersion: String) : UpdateCheckResult
    data class UpdateAvailable(val release: UpdateReleaseInfo) : UpdateCheckResult
    data class Failure(val kind: UpdateErrorKind, val message: String) : UpdateCheckResult
}

sealed interface ApkVerificationResult {
    data class Verified(val apkSha256: String, val versionCode: Long) : ApkVerificationResult
    data class Invalid(val kind: UpdateErrorKind, val message: String) : ApkVerificationResult
}

class AppUpdateRepository(
    private val githubOwner: String,
    private val githubRepo: String
) {
    val isConfigured: Boolean
        get() = githubOwner.isNotBlank() && githubRepo.isNotBlank()

    val releasesPageUrl: String
        get() = "https://github.com/$githubOwner/$githubRepo/releases"

    private val latestApiUrl: String
        get() = "https://api.github.com/repos/$githubOwner/$githubRepo/releases/latest"

    suspend fun checkForUpdates(currentVersionName: String): UpdateCheckResult =
        withContext(Dispatchers.IO) {
            if (!isConfigured) return@withContext UpdateCheckResult.Unconfigured
            if (!isAllowedHttpsUrl(latestApiUrl)) {
                return@withContext UpdateCheckResult.Failure(
                    UpdateErrorKind.INVALID_RESPONSE,
                    "Update endpoint must use HTTPS on GitHub."
                )
            }

            var connection: HttpURLConnection? = null
            try {
                connection = (URL(latestApiUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = CONNECT_TIMEOUT_MS
                    readTimeout = READ_TIMEOUT_MS
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
                    setRequestProperty("User-Agent", "NOOR-AI-Android/$currentVersionName")
                }

                val code = connection.responseCode
                when (code) {
                    HttpURLConnection.HTTP_OK -> {
                        val body = connection.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                        val release = parseGitHubReleaseJson(body)
                            ?: return@withContext UpdateCheckResult.Failure(
                                UpdateErrorKind.INVALID_RESPONSE,
                                "The latest release does not contain a valid Android APK asset."
                            )

                        val comparison = compareVersions(release.versionName, currentVersionName)
                        if (comparison > 0) {
                            UpdateCheckResult.UpdateAvailable(release)
                        } else {
                            UpdateCheckResult.UpToDate(release.versionName)
                        }
                    }
                    HttpURLConnection.HTTP_NOT_FOUND -> UpdateCheckResult.Failure(
                        UpdateErrorKind.NOT_FOUND,
                        "No published GitHub release was found yet."
                    )
                    HttpURLConnection.HTTP_FORBIDDEN, 429 -> UpdateCheckResult.Failure(
                        UpdateErrorKind.RATE_LIMITED,
                        "GitHub API rate limit reached. Please try again later."
                    )
                    else -> UpdateCheckResult.Failure(
                        UpdateErrorKind.NETWORK,
                        "Update server returned HTTP $code."
                    )
                }
            } catch (_: SocketTimeoutException) {
                UpdateCheckResult.Failure(
                    UpdateErrorKind.TIMEOUT,
                    "Connection timed out on a slow network. Please try again."
                )
            } catch (_: UnknownHostException) {
                UpdateCheckResult.Failure(
                    UpdateErrorKind.NETWORK,
                    "Unable to reach GitHub. Check your internet connection."
                )
            } catch (_: SSLException) {
                UpdateCheckResult.Failure(
                    UpdateErrorKind.NETWORK,
                    "Secure HTTPS connection could not be verified."
                )
            } catch (e: Exception) {
                UpdateCheckResult.Failure(
                    UpdateErrorKind.INVALID_RESPONSE,
                    e.message ?: "Unable to check for updates right now."
                )
            } finally {
                connection?.disconnect()
            }
        }

    suspend fun downloadApk(
        context: Context,
        release: UpdateReleaseInfo,
        onProgress: (bytesDownloaded: Long, totalBytes: Long) -> Unit
    ): Result<File> = withContext(Dispatchers.IO) {
        if (!isAllowedHttpsUrl(release.apkDownloadUrl)) {
            return@withContext Result.failure(
                IllegalArgumentException("Refusing to download APK from untrusted or non-HTTPS URL.")
            )
        }

        val updatesDir = File(context.cacheDir, UPDATES_DIR_NAME).apply { mkdirs() }
        val safeFileName = sanitizeApkFileName(release.apkFileName)
        val partFile = File(updatesDir, "$safeFileName.part")
        val finalFile = File(updatesDir, safeFileName)
        if (partFile.exists()) partFile.delete()

        var connection: HttpURLConnection? = null
        try {
            connection = openValidatedHttpsConnection(release.apkDownloadUrl)
            val contentLength = connection.contentLengthLong
            val expectedTotal = if (contentLength > 0L) contentLength else release.apkSizeBytes

            if (expectedTotal > MAX_APK_SIZE_BYTES) {
                return@withContext Result.failure(
                    IllegalStateException("Update file exceeds the maximum permitted size.")
                )
            }

            var downloaded = 0L
            connection.inputStream.use { input ->
                FileOutputStream(partFile).use { output ->
                    val buffer = ByteArray(16 * 1024)
                    var read: Int
                    var lastReportTime = 0L
                    while (input.read(buffer).also { read = it } != -1) {
                        currentCoroutineContext().ensureActive()
                        output.write(buffer, 0, read)
                        downloaded += read
                        if (downloaded > MAX_APK_SIZE_BYTES) {
                            throw IllegalStateException("Downloaded file exceeded maximum permitted size.")
                        }
                        val now = System.currentTimeMillis()
                        if (now - lastReportTime >= 120L || downloaded == expectedTotal) {
                            onProgress(downloaded, expectedTotal)
                            lastReportTime = now
                        }
                    }
                    output.flush()
                }
            }

            if (downloaded < MIN_APK_SIZE_BYTES) {
                partFile.delete()
                return@withContext Result.failure(
                    IllegalStateException("Downloaded file is too small to be a valid APK.")
                )
            }

            if (finalFile.exists()) finalFile.delete()
            if (!partFile.renameTo(finalFile)) {
                partFile.copyTo(finalFile, overwrite = true)
                partFile.delete()
            }
            Result.success(finalFile)
        } catch (e: Exception) {
            partFile.delete()
            Result.failure(e)
        } finally {
            connection?.disconnect()
        }
    }

    private fun openValidatedHttpsConnection(initialUrl: String): HttpURLConnection {
        var currentUrl = initialUrl
        repeat(MAX_REDIRECTS) {
            if (!isAllowedHttpsUrl(currentUrl)) {
                throw SecurityException("Blocked redirect to untrusted or non-HTTPS URL.")
            }
            val conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                requestMethod = "GET"
                connectTimeout = CONNECT_TIMEOUT_MS
                readTimeout = DOWNLOAD_READ_TIMEOUT_MS
                setRequestProperty("Accept", "application/octet-stream")
                setRequestProperty("User-Agent", "NOOR-AI-Android-Updater")
            }
            val code = conn.responseCode
            if (code in 300..399) {
                val location = conn.getHeaderField("Location")
                conn.disconnect()
                if (location.isNullOrBlank()) {
                    throw IllegalStateException("Redirect missing Location header.")
                }
                currentUrl = URI(currentUrl).resolve(location).toString()
            } else if (code == HttpURLConnection.HTTP_OK) {
                return conn
            } else {
                conn.disconnect()
                throw IllegalStateException("Download server returned HTTP $code.")
            }
        }
        throw IllegalStateException("Too many redirects while downloading update APK.")
    }

    @Suppress("DEPRECATION")
    fun verifyDownloadedApk(
        context: Context,
        apkFile: File,
        expectedSha256: String?,
        installedVersionCode: Long
    ): ApkVerificationResult {
        if (!apkFile.exists() || apkFile.length() < MIN_APK_SIZE_BYTES) {
            return ApkVerificationResult.Invalid(
                UpdateErrorKind.INVALID_APK,
                "Downloaded file is missing or corrupted."
            )
        }

        val actualSha256 = computeFileSha256(apkFile)
        if (!expectedSha256.isNullOrBlank() && !actualSha256.equals(expectedSha256.trim(), ignoreCase = true)) {
            return ApkVerificationResult.Invalid(
                UpdateErrorKind.CHECKSUM_MISMATCH,
                "APK checksum does not match the official GitHub release."
            )
        }

        val pm = context.packageManager
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            PackageManager.GET_SIGNING_CERTIFICATES
        } else {
            PackageManager.GET_SIGNATURES
        }

        val archiveInfo = pm.getPackageArchiveInfo(apkFile.absolutePath, flags)
            ?: return ApkVerificationResult.Invalid(
                UpdateErrorKind.INVALID_APK,
                "Downloaded file is not a valid Android APK package."
            )

        if (archiveInfo.packageName != context.packageName) {
            return ApkVerificationResult.Invalid(
                UpdateErrorKind.PACKAGE_MISMATCH,
                "Package ID mismatch (${archiveInfo.packageName} != ${context.packageName}). Update blocked to protect your data."
            )
        }

        val archiveVersionCode = extractVersionCode(archiveInfo)
        if (archiveVersionCode <= installedVersionCode) {
            return ApkVerificationResult.Invalid(
                UpdateErrorKind.DOWNGRADE_BLOCKED,
                "Downloaded build ($archiveVersionCode) is not newer than installed build ($installedVersionCode)."
            )
        }

        val installedCerts = getSigningCertSha256Set(pm.getPackageInfo(context.packageName, flags))
        val archiveCerts = getSigningCertSha256Set(archiveInfo)
        if (installedCerts.isNotEmpty() && archiveCerts.isNotEmpty() && installedCerts.intersect(archiveCerts).isEmpty()) {
            return ApkVerificationResult.Invalid(
                UpdateErrorKind.SIGNATURE_MISMATCH,
                "Signing certificate does not match the installed app. Upgrading with a different key would require uninstalling and losing data."
            )
        }

        return ApkVerificationResult.Verified(actualSha256, archiveVersionCode)
    }

    fun getInstalledSigningCertFingerprint(context: Context): String? = runCatching {
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            PackageManager.GET_SIGNING_CERTIFICATES
        } else {
            PackageManager.GET_SIGNATURES
        }
        val info = context.packageManager.getPackageInfo(context.packageName, flags)
        getSigningCertSha256Set(info).firstOrNull()
    }.getOrNull()

    fun canRequestPackageInstalls(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.packageManager.canRequestPackageInstalls()
        } else {
            true
        }
    }

    fun buildUnknownSourcesSettingsIntent(context: Context): Intent {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${context.packageName}")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        } else {
            Intent(Settings.ACTION_SECURITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }

    fun buildInstallIntent(context: Context, apkFile: File): Intent {
        val apkUri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            apkFile
        )
        return Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
    }

    fun clearCachedUpdateApks(context: Context) {
        val updatesDir = File(context.cacheDir, UPDATES_DIR_NAME)
        if (updatesDir.exists()) {
            updatesDir.listFiles()?.forEach { it.delete() }
        }
    }

    companion object {
        private const val UPDATES_DIR_NAME = "updates"
        private const val CONNECT_TIMEOUT_MS = 12_000
        private const val READ_TIMEOUT_MS = 15_000
        private const val DOWNLOAD_READ_TIMEOUT_MS = 30_000
        private const val MAX_REDIRECTS = 5
        private const val MIN_APK_SIZE_BYTES = 100L * 1024L
        private const val MAX_APK_SIZE_BYTES = 500L * 1024L * 1024L

        private val ALLOWED_GITHUB_HOSTS = setOf(
            "api.github.com",
            "github.com",
            "objects.githubusercontent.com",
            "release-assets.githubusercontent.com"
        )

        private val SHA256_HEX_REGEX = Regex("\\b([a-fA-F0-9]{64})\\b")
        private val SHA256_BODY_LINE_REGEX = Regex("(?i)sha-?256\\s*[:=]\\s*([a-fA-F0-9]{64})")
        private val SEMVER_REGEX = Regex("^v?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z.-]+))?(?:\\+[0-9A-Za-z.-]+)?$")

        fun parseSemVer(raw: String): SemanticVersion? {
            val match = SEMVER_REGEX.matchEntire(raw.trim()) ?: return null
            val major = match.groupValues[1].toIntOrNull() ?: return null
            val minor = match.groupValues[2].toIntOrNull() ?: return null
            val patch = match.groupValues[3].toIntOrNull() ?: return null
            val pre = match.groupValues[4].takeIf { it.isNotBlank() }
            return SemanticVersion(major, minor, patch, pre)
        }

        fun compareVersions(candidate: String, current: String): Int {
            val c = parseSemVer(candidate)
            val cur = parseSemVer(current)
            if (c != null && cur != null) return c.compareTo(cur)
            return candidate.trim().removePrefix("v").compareTo(current.trim().removePrefix("v"))
        }

        fun isAllowedHttpsUrl(rawUrl: String): Boolean {
            return runCatching {
                val uri = URI(rawUrl.trim())
                val scheme = uri.scheme?.lowercase()
                val host = uri.host?.lowercase()
                scheme == "https" && host != null && host in ALLOWED_GITHUB_HOSTS
            }.getOrDefault(false)
        }

        fun sanitizeApkFileName(rawName: String): String {
            val base = rawName.substringAfterLast('/').substringAfterLast('\\')
                .replace(Regex("[^A-Za-z0-9._-]"), "_")
            return if (base.endsWith(".apk", ignoreCase = true)) base else "noor-ai-update.apk"
        }

        fun extractExpectedSha256(digestField: String?, releaseBody: String): String? {
            if (!digestField.isNullOrBlank()) {
                val cleaned = digestField.removePrefix("sha256:").removePrefix("SHA256:").trim()
                if (SHA256_HEX_REGEX.matches(cleaned)) return cleaned.lowercase()
            }
            val bodyMatch = SHA256_BODY_LINE_REGEX.find(releaseBody)
            return bodyMatch?.groupValues?.getOrNull(1)?.lowercase()
        }

        fun parseGitHubReleaseJson(rawJson: String): UpdateReleaseInfo? {
            return runCatching {
                val root = JSONObject(rawJson)
                if (root.optBoolean("draft", false)) return null
                val tagName = root.optString("tag_name", "").trim()
                if (tagName.isEmpty()) return null
                val versionName = tagName.removePrefix("v").removePrefix("V")
                val releaseTitle = root.optString("name", tagName).ifBlank { tagName }
                val releaseNotes = root.optString("body", "").trim()
                val publishedAt = root.optString("published_at", "")
                val htmlUrl = root.optString("html_url", "")

                val assets = root.optJSONArray("assets") ?: return null
                var apkAsset: JSONObject? = null
                for (i in 0 until assets.length()) {
                    val asset = assets.optJSONObject(i) ?: continue
                    val name = asset.optString("name", "")
                    if (name.endsWith(".apk", ignoreCase = true)) {
                        apkAsset = asset
                        // Prefer release-signed APK over debug APK if both exist
                        if (!name.contains("debug", ignoreCase = true)) break
                    }
                }
                val chosen = apkAsset ?: return null
                val downloadUrl = chosen.optString("browser_download_url", "")
                if (!isAllowedHttpsUrl(downloadUrl)) return null

                val expectedSha = extractExpectedSha256(
                    digestField = chosen.optString("digest", "").takeIf { it.isNotBlank() },
                    releaseBody = releaseNotes
                )

                UpdateReleaseInfo(
                    tagName = tagName,
                    versionName = versionName,
                    releaseTitle = releaseTitle,
                    releaseNotes = releaseNotes,
                    publishedAtIso = publishedAt,
                    htmlUrl = htmlUrl,
                    apkFileName = chosen.optString("name", "noor-ai-$versionName.apk"),
                    apkDownloadUrl = downloadUrl,
                    apkSizeBytes = chosen.optLong("size", 0L),
                    expectedSha256 = expectedSha
                )
            }.getOrNull()
        }

        fun computeFileSha256(file: File): String {
            val md = MessageDigest.getInstance("SHA-256")
            file.inputStream().use { input ->
                val buf = ByteArray(16 * 1024)
                var read: Int
                while (input.read(buf).also { read = it } != -1) {
                    md.update(buf, 0, read)
                }
            }
            return md.digest().joinToString("") { "%02x".format(it) }
        }

        fun computeBytesSha256(bytes: ByteArray): String {
            val md = MessageDigest.getInstance("SHA-256")
            return md.digest(bytes).joinToString("") { "%02x".format(it) }
        }

        @Suppress("DEPRECATION")
        private fun extractVersionCode(info: PackageInfo): Long {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                info.longVersionCode
            } else {
                info.versionCode.toLong()
            }
        }

        @Suppress("DEPRECATION")
        private fun getSigningCertSha256Set(info: PackageInfo): Set<String> {
            val signatures = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val signingInfo = info.signingInfo
                when {
                    signingInfo == null -> emptyArray()
                    signingInfo.hasMultipleSigners() -> signingInfo.apkContentsSigners
                    else -> signingInfo.signingCertificateHistory
                }
            } else {
                info.signatures ?: emptyArray()
            }
            return signatures.map { sig -> computeBytesSha256(sig.toByteArray()) }.toSet()
        }
    }
}
