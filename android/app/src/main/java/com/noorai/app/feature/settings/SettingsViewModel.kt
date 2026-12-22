package com.noorai.app.feature.settings

import android.app.Application
import android.content.Context
import android.content.Intent
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.noorai.app.BuildConfig
import com.noorai.app.core.data.ApkVerificationResult
import com.noorai.app.core.data.AppUpdateRepository
import com.noorai.app.core.data.UpdateCheckResult
import com.noorai.app.core.model.UpdateErrorKind
import com.noorai.app.core.model.UpdateReleaseInfo
import com.noorai.app.core.model.UpdateStatus
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.io.File

private val Context.updatePreferencesDataStore by preferencesDataStore(name = "noor_update_prefs")

data class AboutVersionInfo(
    val packageId: String = BuildConfig.APPLICATION_ID,
    val versionName: String = BuildConfig.VERSION_NAME,
    val versionCode: Long = BuildConfig.VERSION_CODE.toLong(),
    val githubOwner: String = BuildConfig.UPDATE_GITHUB_OWNER,
    val githubRepo: String = BuildConfig.UPDATE_GITHUB_REPO,
    val signingCertFingerprint: String? = null
) {
    val isUpdateSourceConfigured: Boolean
        get() = githubOwner.isNotBlank() && githubRepo.isNotBlank()
}

data class SettingsUiState(
    val about: AboutVersionInfo = AboutVersionInfo(),
    val updateStatus: UpdateStatus = if (BuildConfig.UPDATE_GITHUB_OWNER.isNotBlank() &&
        BuildConfig.UPDATE_GITHUB_REPO.isNotBlank()
    ) {
        UpdateStatus.Idle
    } else {
        UpdateStatus.Unconfigured
    },
    val lastCheckedEpochMs: Long? = null
)

class SettingsViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = AppUpdateRepository(
        githubOwner = BuildConfig.UPDATE_GITHUB_OWNER,
        githubRepo = BuildConfig.UPDATE_GITHUB_REPO
    )
    private var downloadJob: Job? = null
    private var pendingInstallApk: Pair<UpdateReleaseInfo, File>? = null

    private val _uiState = MutableStateFlow(
        SettingsUiState(
            about = AboutVersionInfo(
                signingCertFingerprint = repository.getInstalledSigningCertFingerprint(application)
            )
        )
    )
    val uiState: StateFlow<SettingsUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            val prefs = getApplication<Application>().updatePreferencesDataStore.data.first()
            val savedTs = prefs[KEY_LAST_CHECKED_MS]
            if (savedTs != null && savedTs > 0L) {
                _uiState.update { it.copy(lastCheckedEpochMs = savedTs) }
            }

            // Automatically check for a new release when the app opens, at most once every 12 hours.
            // Downloading and installing still require the user's explicit action.
            val now = System.currentTimeMillis()
            if (savedTs == null || savedTs <= 0L ||
                savedTs > now || now - savedTs >= AUTO_CHECK_INTERVAL_MS
            ) {
                checkForUpdates()
            }
        }
    }

    fun checkForUpdates() {
        val current = _uiState.value
        if (current.updateStatus is UpdateStatus.Checking || current.updateStatus is UpdateStatus.Downloading) {
            return
        }
        if (!repository.isConfigured) {
            _uiState.update { it.copy(updateStatus = UpdateStatus.Unconfigured) }
            return
        }

        _uiState.update { it.copy(updateStatus = UpdateStatus.Checking) }
        viewModelScope.launch {
            val now = System.currentTimeMillis()
            val result = repository.checkForUpdates(current.about.versionName)
            when (result) {
                is UpdateCheckResult.Unconfigured -> {
                    _uiState.update { it.copy(updateStatus = UpdateStatus.Unconfigured) }
                }
                is UpdateCheckResult.UpToDate -> {
                    saveLastCheckedTimestamp(now)
                    _uiState.update {
                        it.copy(
                            updateStatus = UpdateStatus.UpToDate(result.latestVersion),
                            lastCheckedEpochMs = now
                        )
                    }
                }
                is UpdateCheckResult.UpdateAvailable -> {
                    saveLastCheckedTimestamp(now)
                    _uiState.update {
                        it.copy(
                            updateStatus = UpdateStatus.UpdateAvailable(result.release),
                            lastCheckedEpochMs = now
                        )
                    }
                }
                is UpdateCheckResult.Failure -> {
                    _uiState.update {
                        it.copy(updateStatus = UpdateStatus.Error(result.kind, result.message))
                    }
                }
            }
        }
    }

    fun downloadUpdate(release: UpdateReleaseInfo) {
        downloadJob?.cancel()
        val app = getApplication<Application>()
        _uiState.update {
            it.copy(
                updateStatus = UpdateStatus.Downloading(
                    release = release,
                    bytesDownloaded = 0L,
                    totalBytes = release.apkSizeBytes
                )
            )
        }
        downloadJob = viewModelScope.launch {
            val downloadResult = repository.downloadApk(app, release) { downloaded, total ->
                _uiState.update {
                    it.copy(
                        updateStatus = UpdateStatus.Downloading(
                            release = release,
                            bytesDownloaded = downloaded,
                            totalBytes = total
                        )
                    )
                }
            }

            downloadResult
                .onSuccess { apkFile ->
                    _uiState.update { it.copy(updateStatus = UpdateStatus.Verifying(release)) }
                    when (
                        val verification = repository.verifyDownloadedApk(
                            context = app,
                            apkFile = apkFile,
                            expectedSha256 = release.expectedSha256,
                            installedVersionCode = _uiState.value.about.versionCode
                        )
                    ) {
                        is ApkVerificationResult.Verified -> {
                            pendingInstallApk = release to apkFile
                            if (repository.canRequestPackageInstalls(app)) {
                                _uiState.update {
                                    it.copy(
                                        updateStatus = UpdateStatus.ReadyToInstall(
                                            release = release,
                                            apkFilePath = apkFile.absolutePath
                                        )
                                    )
                                }
                            } else {
                                _uiState.update {
                                    it.copy(
                                        updateStatus = UpdateStatus.NeedsInstallPermission(
                                            release = release,
                                            apkFilePath = apkFile.absolutePath
                                        )
                                    )
                                }
                            }
                        }
                        is ApkVerificationResult.Invalid -> {
                            apkFile.delete()
                            pendingInstallApk = null
                            _uiState.update {
                                it.copy(
                                    updateStatus = UpdateStatus.Error(
                                        kind = verification.kind,
                                        message = verification.message,
                                        release = release
                                    )
                                )
                            }
                        }
                    }
                }
                .onFailure { error ->
                    if (error is CancellationException) {
                        _uiState.update { it.copy(updateStatus = UpdateStatus.UpdateAvailable(release)) }
                    } else {
                        _uiState.update {
                            it.copy(
                                updateStatus = UpdateStatus.Error(
                                    kind = UpdateErrorKind.DOWNLOAD_FAILED,
                                    message = error.message ?: "Download failed. Please check your connection and retry.",
                                    release = release
                                )
                            )
                        }
                    }
                }
        }
    }

    fun cancelDownload() {
        downloadJob?.cancel()
        downloadJob = null
    }

    fun buildInstallIntentOrRequestPermission(): Intent? {
        val pending = pendingInstallApk ?: return null
        val app = getApplication<Application>()
        val (release, apkFile) = pending
        if (!apkFile.exists()) {
            _uiState.update {
                it.copy(
                    updateStatus = UpdateStatus.Error(
                        kind = UpdateErrorKind.INVALID_APK,
                        message = "Downloaded APK is no longer available. Please download again.",
                        release = release
                    )
                )
            }
            return null
        }
        return if (repository.canRequestPackageInstalls(app)) {
            runCatching {
                repository.buildInstallIntent(app, apkFile)
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        updateStatus = UpdateStatus.Error(
                            kind = UpdateErrorKind.INSTALLER_ERROR,
                            message = err.message ?: "Unable to launch Android package installer.",
                            release = release
                        )
                    )
                }
            }.getOrNull()
        } else {
            _uiState.update {
                it.copy(
                    updateStatus = UpdateStatus.NeedsInstallPermission(
                        release = release,
                        apkFilePath = apkFile.absolutePath
                    )
                )
            }
            repository.buildUnknownSourcesSettingsIntent(app)
        }
    }

    fun onInstallerReturned() {
        val pending = pendingInstallApk ?: return
        val app = getApplication<Application>()
        val (release, apkFile) = pending
        if (!repository.canRequestPackageInstalls(app)) {
            _uiState.update {
                it.copy(
                    updateStatus = UpdateStatus.NeedsInstallPermission(
                        release = release,
                        apkFilePath = apkFile.absolutePath
                    )
                )
            }
        } else {
            // If the app is still running on the old version, the user cancelled the installer dialog.
            _uiState.update {
                it.copy(
                    updateStatus = UpdateStatus.InstallCancelled(
                        release = release,
                        apkFilePath = apkFile.absolutePath
                    )
                )
            }
        }
    }

    private suspend fun saveLastCheckedTimestamp(epochMs: Long) {
        getApplication<Application>().updatePreferencesDataStore.edit { prefs ->
            prefs[KEY_LAST_CHECKED_MS] = epochMs
        }
    }

    override fun onCleared() {
        downloadJob?.cancel()
        super.onCleared()
    }

    companion object {
        private const val AUTO_CHECK_INTERVAL_MS = 12L * 60L * 60L * 1000L
        private val KEY_LAST_CHECKED_MS = longPreferencesKey("last_checked_epoch_ms")
    }
}
