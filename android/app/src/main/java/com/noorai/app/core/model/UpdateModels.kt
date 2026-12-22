package com.noorai.app.core.model

data class SemanticVersion(
    val major: Int,
    val minor: Int,
    val patch: Int,
    val preRelease: String? = null
) : Comparable<SemanticVersion> {
    override fun compareTo(other: SemanticVersion): Int {
        if (major != other.major) return major.compareTo(other.major)
        if (minor != other.minor) return minor.compareTo(other.minor)
        if (patch != other.patch) return patch.compareTo(other.patch)
        if (preRelease == other.preRelease) return 0
        // Stable release (null preRelease) sorts newer than any pre-release of the same X.Y.Z
        if (preRelease == null) return 1
        if (other.preRelease == null) return -1
        return preRelease.compareTo(other.preRelease)
    }
}

data class UpdateReleaseInfo(
    val tagName: String,
    val versionName: String,
    val releaseTitle: String,
    val releaseNotes: String,
    val publishedAtIso: String,
    val htmlUrl: String,
    val apkFileName: String,
    val apkDownloadUrl: String,
    val apkSizeBytes: Long,
    val expectedSha256: String?
)

enum class UpdateErrorKind {
    NETWORK,
    TIMEOUT,
    RATE_LIMITED,
    NOT_FOUND,
    INVALID_RESPONSE,
    DOWNLOAD_FAILED,
    INVALID_APK,
    PACKAGE_MISMATCH,
    SIGNATURE_MISMATCH,
    DOWNGRADE_BLOCKED,
    CHECKSUM_MISMATCH,
    INSTALLER_ERROR
}

sealed interface UpdateStatus {
    data object Idle : UpdateStatus
    data object Unconfigured : UpdateStatus
    data object Checking : UpdateStatus
    data class UpToDate(val latestVersion: String? = null) : UpdateStatus
    data class UpdateAvailable(val release: UpdateReleaseInfo) : UpdateStatus
    data class Downloading(
        val release: UpdateReleaseInfo,
        val bytesDownloaded: Long,
        val totalBytes: Long
    ) : UpdateStatus {
        val progressFraction: Float
            get() = if (totalBytes > 0L) {
                (bytesDownloaded.toFloat() / totalBytes.toFloat()).coerceIn(0f, 1f)
            } else {
                0f
            }
    }
    data class Verifying(val release: UpdateReleaseInfo) : UpdateStatus
    data class NeedsInstallPermission(
        val release: UpdateReleaseInfo,
        val apkFilePath: String
    ) : UpdateStatus
    data class ReadyToInstall(
        val release: UpdateReleaseInfo,
        val apkFilePath: String
    ) : UpdateStatus
    data class InstallCancelled(
        val release: UpdateReleaseInfo,
        val apkFilePath: String
    ) : UpdateStatus
    data class Error(
        val kind: UpdateErrorKind,
        val message: String,
        val release: UpdateReleaseInfo? = null
    ) : UpdateStatus
}
