package com.noorai.app.feature.settings

import android.content.Intent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import com.noorai.app.R
import com.noorai.app.core.designsystem.LocalNoorColors
import com.noorai.app.core.model.SupportedLanguage
import com.noorai.app.core.model.TextScalePreference
import com.noorai.app.core.model.UpdateStatus
import com.noorai.app.core.ui.NoorLargeActionButton
import com.noorai.app.core.ui.NoorSectionHeading
import com.noorai.app.core.ui.NoorSurfaceCard
import java.text.DateFormat
import java.util.Date

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SettingsScreen(
    language: SupportedLanguage,
    darkTheme: Boolean,
    textScale: TextScalePreference,
    settingsUiState: SettingsUiState,
    widthSizeClass: WindowWidthSizeClass,
    onSelectLanguage: (SupportedLanguage) -> Unit,
    onToggleTheme: () -> Unit,
    onSelectTextScale: (TextScalePreference) -> Unit,
    onCheckForUpdates: () -> Unit,
    onDownloadUpdate: (com.noorai.app.core.model.UpdateReleaseInfo) -> Unit,
    onCancelDownload: () -> Unit,
    onBuildInstallIntent: () -> Intent?,
    onInstallerReturned: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val horizontalPadding = if (widthSizeClass == WindowWidthSizeClass.Compact) 16.dp else 28.dp

    val installerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) {
        onInstallerReturned()
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = horizontalPadding, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        item {
            NoorSectionHeading(
                title = stringResource(R.string.settings_title),
                subtitle = stringResource(R.string.settings_subtitle)
            )
        }

        // Language, Theme & Accessibility
        item {
            NoorSurfaceCard {
                NoorSectionHeading(
                    title = stringResource(R.string.settings_display_title),
                    subtitle = stringResource(R.string.settings_display_subtitle)
                )

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    SupportedLanguage.entries.forEach { lang ->
                        FilterChip(
                            selected = language == lang,
                            onClick = { onSelectLanguage(lang) },
                            label = { Text(lang.nativeLabel) }
                        )
                    }
                }

                HorizontalDivider(color = LocalNoorColors.current.hairline)

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = stringResource(R.string.settings_dark_theme),
                        style = MaterialTheme.typography.bodyLarge
                    )
                    Switch(
                        checked = darkTheme,
                        onCheckedChange = { onToggleTheme() }
                    )
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    TextScalePreference.entries.forEach { scale ->
                        FilterChip(
                            selected = textScale == scale,
                            onClick = { onSelectTextScale(scale) },
                            label = { Text(scale.labelKey) }
                        )
                    }
                }
            }
        }

        // In-App Update Center (GitHub Releases APK)
        item {
            NoorSurfaceCard {
                NoorSectionHeading(
                    title = stringResource(R.string.update_center_title),
                    subtitle = stringResource(R.string.update_center_subtitle)
                )

                Text(
                    text = "${stringResource(R.string.update_current_version)}: ${settingsUiState.about.versionName} (${settingsUiState.about.versionCode})",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurface
                )

                settingsUiState.lastCheckedEpochMs?.let { ts ->
                    val formatted = DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT)
                        .format(Date(ts))
                    Text(
                        text = "${stringResource(R.string.update_last_checked)}: $formatted",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                when (val status = settingsUiState.updateStatus) {
                    is UpdateStatus.Idle -> {
                        NoorLargeActionButton(
                            label = stringResource(R.string.update_check_button),
                            onClick = onCheckForUpdates
                        )
                    }
                    is UpdateStatus.Unconfigured -> {
                        Text(
                            text = stringResource(R.string.update_unconfigured),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    is UpdateStatus.Checking -> {
                        LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
                        Text(
                            text = stringResource(R.string.update_checking),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    is UpdateStatus.UpToDate -> {
                        Text(
                            text = stringResource(R.string.update_up_to_date) +
                                (status.latestVersion?.let { " (v$it)" } ?: ""),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        NoorLargeActionButton(
                            label = stringResource(R.string.update_check_button),
                            onClick = onCheckForUpdates
                        )
                    }
                    is UpdateStatus.UpdateAvailable -> {
                        val release = status.release
                        Text(
                            text = "${stringResource(R.string.update_latest_version)}: ${release.versionName}",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        if (release.releaseNotes.isNotBlank()) {
                            HorizontalDivider(color = LocalNoorColors.current.hairline)
                            Text(
                                text = stringResource(R.string.update_release_notes),
                                style = MaterialTheme.typography.labelLarge
                            )
                            Text(
                                text = release.releaseNotes,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            NoorLargeActionButton(
                                label = stringResource(R.string.update_download_button),
                                onClick = { onDownloadUpdate(release) },
                                modifier = Modifier.weight(1f)
                            )
                            OutlinedButton(
                                onClick = onCheckForUpdates,
                                modifier = Modifier.heightIn(min = 52.dp)
                            ) {
                                Text(stringResource(R.string.update_check_button))
                            }
                        }
                    }
                    is UpdateStatus.Downloading -> {
                        val pct = (status.progressFraction * 100f).toInt()
                        val dlMb = status.bytesDownloaded / (1024f * 1024f)
                        val totalMb = status.totalBytes / (1024f * 1024f)
                        if (status.totalBytes > 0L) {
                            LinearProgressIndicator(
                                progress = { status.progressFraction },
                                modifier = Modifier.fillMaxWidth()
                            )
                            Text(
                                text = "${stringResource(R.string.update_downloading)} $pct% (${"%.1f".format(dlMb)} / ${"%.1f".format(totalMb)} MB)",
                                style = MaterialTheme.typography.bodyMedium
                            )
                        } else {
                            LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
                            Text(
                                text = "${stringResource(R.string.update_downloading)} ${"%.1f".format(dlMb)} MB",
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                        OutlinedButton(
                            onClick = onCancelDownload,
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Text(stringResource(R.string.update_cancel))
                        }
                    }
                    is UpdateStatus.Verifying -> {
                        LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
                        Text(
                            text = stringResource(R.string.update_verifying),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    is UpdateStatus.NeedsInstallPermission -> {
                        Text(
                            text = stringResource(R.string.update_permission_needed),
                            style = MaterialTheme.typography.bodyMedium,
                            color = LocalNoorColors.current.gold
                        )
                        NoorLargeActionButton(
                            label = stringResource(R.string.update_allow_install_button),
                            onClick = {
                                onBuildInstallIntent()?.let { intent ->
                                    runCatching { installerLauncher.launch(intent) }
                                        .onFailure { context.startActivity(intent) }
                                }
                            }
                        )
                    }
                    is UpdateStatus.ReadyToInstall -> {
                        Text(
                            text = "${stringResource(R.string.update_ready_to_install)} (${status.release.versionName})",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        NoorLargeActionButton(
                            label = stringResource(R.string.update_install_button),
                            onClick = {
                                onBuildInstallIntent()?.let { intent ->
                                    runCatching { installerLauncher.launch(intent) }
                                }
                            }
                        )
                    }
                    is UpdateStatus.InstallCancelled -> {
                        Text(
                            text = stringResource(R.string.update_install_cancelled),
                            style = MaterialTheme.typography.bodyMedium,
                            color = LocalNoorColors.current.gold
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            NoorLargeActionButton(
                                label = stringResource(R.string.update_install_button),
                                onClick = {
                                    onBuildInstallIntent()?.let { intent ->
                                        runCatching { installerLauncher.launch(intent) }
                                    }
                                }
                            )
                            OutlinedButton(
                                onClick = onCheckForUpdates,
                                modifier = Modifier.heightIn(min = 52.dp)
                            ) {
                                Text(stringResource(R.string.update_check_button))
                            }
                        }
                    }
                    is UpdateStatus.Error -> {
                        Text(
                            text = status.message,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.error
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            status.release?.let { rel ->
                                NoorLargeActionButton(
                                    label = stringResource(R.string.update_retry_download),
                                    onClick = { onDownloadUpdate(rel) }
                                )
                            }
                            OutlinedButton(
                                onClick = onCheckForUpdates,
                                modifier = Modifier.heightIn(min = 52.dp)
                            ) {
                                Text(stringResource(R.string.update_check_button))
                            }
                        }
                    }
                }

                Text(
                    text = stringResource(R.string.update_data_safe_note),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // About / Version & Free Promise
        item {
            NoorSurfaceCard {
                NoorSectionHeading(
                    title = stringResource(R.string.about_title),
                    subtitle = stringResource(R.string.about_subtitle)
                )
                Text(
                    text = "Package ID: ${settingsUiState.about.packageId}",
                    style = MaterialTheme.typography.bodyMedium,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    text = "Version: ${settingsUiState.about.versionName} (Build ${settingsUiState.about.versionCode})",
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    text = "Update Channel: GitHub Releases (HTTPS)" +
                        if (settingsUiState.about.isUpdateSourceConfigured) {
                            " · ${settingsUiState.about.githubOwner}/${settingsUiState.about.githubRepo}"
                        } else {
                            " · Not configured in this build"
                        },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                settingsUiState.about.signingCertFingerprint?.let { fp ->
                    val shortFp = if (fp.length > 24) "${fp.take(16)}…${fp.takeLast(8)}" else fp
                    Text(
                        text = "Signing SHA-256: $shortFp",
                        style = MaterialTheme.typography.bodySmall,
                        fontFamily = FontFamily.Monospace,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                HorizontalDivider(color = LocalNoorColors.current.hairline)
                Text(
                    text = stringResource(R.string.about_free_notice),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}
