package com.noorai.app

import com.noorai.app.core.data.AppUpdateRepository
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AppUpdateRepositoryTest {

    @Test
    fun semVerComparisonHandlesPreReleaseAndUpgradeOrder() {
        assertTrue(AppUpdateRepository.compareVersions("1.0.0", "1.0.0-foundation") > 0)
        assertTrue(AppUpdateRepository.compareVersions("1.0.1", "1.0.0-foundation") > 0)
        assertTrue(AppUpdateRepository.compareVersions("v1.2.0", "1.1.9") > 0)
        assertEquals(0, AppUpdateRepository.compareVersions("v1.0.0", "1.0.0"))
        assertTrue(AppUpdateRepository.compareVersions("1.0.0", "1.0.1") < 0)
    }

    @Test
    fun allowsOnlyHttpsGitHubReleaseHosts() {
        assertTrue(AppUpdateRepository.isAllowedHttpsUrl("https://api.github.com/repos/org/noor/releases/latest"))
        assertTrue(AppUpdateRepository.isAllowedHttpsUrl("https://github.com/org/noor/releases/download/v1.0.1/noor.apk"))
        assertTrue(AppUpdateRepository.isAllowedHttpsUrl("https://objects.githubusercontent.com/some/path/noor.apk"))
        assertTrue(AppUpdateRepository.isAllowedHttpsUrl("https://release-assets.githubusercontent.com/some/path/noor.apk"))

        assertFalse(AppUpdateRepository.isAllowedHttpsUrl("http://github.com/org/noor/releases/download/v1.0.1/noor.apk"))
        assertFalse(AppUpdateRepository.isAllowedHttpsUrl("https://github.com.evil.example/noor.apk"))
        assertFalse(AppUpdateRepository.isAllowedHttpsUrl("https://evil.example/github.com/noor.apk"))
        assertFalse(AppUpdateRepository.isAllowedHttpsUrl("file:///data/local/tmp/noor.apk"))
    }

    @Test
    fun parsesValidGitHubReleaseJsonAndExtractsSha256Digest() {
        val digestHex = "a".repeat(64)
        val json = """
            {
              "tag_name": "v1.1.0",
              "name": "NOOR AI 1.1.0",
              "draft": false,
              "body": "Improved performance and bug fixes.\nSHA256: $digestHex",
              "published_at": "2026-12-22T00:00:00Z",
              "html_url": "https://github.com/org/noor/releases/tag/v1.1.0",
              "assets": [
                {
                  "name": "noor-ai-1.1.0-release.apk",
                  "size": 24500123,
                  "digest": "sha256:$digestHex",
                  "browser_download_url": "https://github.com/org/noor/releases/download/v1.1.0/noor-ai-1.1.0-release.apk"
                }
              ]
            }
        """.trimIndent()

        val release = AppUpdateRepository.parseGitHubReleaseJson(json)
        assertNotNull(release)
        assertEquals("1.1.0", release!!.versionName)
        assertEquals("noor-ai-1.1.0-release.apk", release.apkFileName)
        assertEquals(24500123L, release.apkSizeBytes)
        assertEquals(digestHex, release.expectedSha256)
    }

    @Test
    fun rejectsDraftOrNonHttpsOrMissingApkReleases() {
        val draftJson = """{"tag_name":"v1.1.0","draft":true,"assets":[{"name":"app.apk","browser_download_url":"https://github.com/o/r/releases/download/v1.1.0/app.apk"}]}"""
        assertNull(AppUpdateRepository.parseGitHubReleaseJson(draftJson))

        val httpAssetJson = """{"tag_name":"v1.1.0","draft":false,"assets":[{"name":"app.apk","browser_download_url":"http://github.com/o/r/releases/download/v1.1.0/app.apk"}]}"""
        assertNull(AppUpdateRepository.parseGitHubReleaseJson(httpAssetJson))

        val noApkJson = """{"tag_name":"v1.1.0","draft":false,"assets":[{"name":"notes.txt","browser_download_url":"https://github.com/o/r/releases/download/v1.1.0/notes.txt"}]}"""
        assertNull(AppUpdateRepository.parseGitHubReleaseJson(noApkJson))

        assertNull(AppUpdateRepository.parseGitHubReleaseJson("{broken-json"))
    }

    @Test
    fun computesExpectedSha256AndSanitizesFileNames() {
        val hash = AppUpdateRepository.computeBytesSha256("noor-ai".toByteArray(Charsets.UTF_8))
        assertEquals(64, hash.length)
        assertEquals(
            "noor-ai_1.0.apk",
            AppUpdateRepository.sanitizeApkFileName("../../evil/noor-ai 1.0.apk")
        )
        assertEquals(
            "noor-ai-update.apk",
            AppUpdateRepository.sanitizeApkFileName("not-an-apk.txt")
        )
    }
}
