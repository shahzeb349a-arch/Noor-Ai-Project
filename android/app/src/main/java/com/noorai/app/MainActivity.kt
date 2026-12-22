package com.noorai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewmodel.compose.viewModel
import com.noorai.app.core.designsystem.NoorTheme
import com.noorai.app.core.navigation.NoorAdaptiveScaffold
import com.noorai.app.core.navigation.NoorTopLevelDestination
import com.noorai.app.feature.dashboard.DashboardScreen
import com.noorai.app.feature.dashboard.DashboardViewModel
import com.noorai.app.feature.quran.QuranScreen
import com.noorai.app.feature.quran.QuranViewModel
import com.noorai.app.feature.settings.SettingsScreen
import com.noorai.app.feature.settings.SettingsViewModel

class MainActivity : ComponentActivity() {
    private lateinit var dashboardViewModel: DashboardViewModel

    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        dashboardViewModel = ViewModelProvider(this)[DashboardViewModel::class.java]

        setContent {
            val widthSizeClass = calculateWindowSizeClass(this).widthSizeClass
            val quranViewModel: QuranViewModel = viewModel()
            val settingsViewModel: SettingsViewModel = viewModel()
            val uiState by dashboardViewModel.uiState.collectAsState()
            val quranUiState by quranViewModel.uiState.collectAsState()
            val settingsUiState by settingsViewModel.uiState.collectAsState()
            var currentDestination by rememberSaveable {
                mutableStateOf(NoorTopLevelDestination.DASHBOARD)
            }

            NoorTheme(
                darkTheme = uiState.darkTheme,
                language = uiState.language,
                textScale = uiState.textScale
            ) {
                NoorAdaptiveScaffold(
                    widthSizeClass = widthSizeClass,
                    currentDestination = currentDestination,
                    onDestinationSelected = { currentDestination = it }
                ) {
                    when (currentDestination) {
                        NoorTopLevelDestination.QURAN -> QuranScreen(
                            uiState = quranUiState,
                            widthSizeClass = widthSizeClass,
                            onSelectTab = quranViewModel::selectTab,
                            onSearchQueryChange = quranViewModel::updateSearchQuery,
                            onOpenSurah = quranViewModel::openSurah,
                            onOpenJuz = quranViewModel::openJuz,
                            onOpenMushafPage = { page -> quranViewModel.openMushafPage(pageNumber = page) },
                            onSelectReaderMode = quranViewModel::selectReaderMode,
                            onCommitMushafScrollProgress = { page, offset, surah, ayah ->
                                quranViewModel.commitMushafScrollProgress(page, offset, surah, ayah)
                            },
                            onToggleFullPageMushaf = quranViewModel::toggleFullPageMushaf,
                            onSelectMushafVerse = quranViewModel::selectMushafVerse,
                            onSetMushafTranslationSheetOpen = quranViewModel::setMushafTranslationSheetOpen,
                            onResumeReading = quranViewModel::resumeLastPosition,
                            onCloseReader = quranViewModel::closeReader,
                            onToggleBookmark = quranViewModel::toggleBookmark,
                            onMarkLastRead = quranViewModel::markLastReadVerse,
                            onUpdateArabicFontSize = quranViewModel::updateArabicFontSize,
                            onUpdateTranslationFontSize = quranViewModel::updateTranslationFontSize,
                            onSetTranslationVisible = quranViewModel::setTranslationVisible,
                            onSelectTranslationLanguage = quranViewModel::selectTranslationLanguage,
                            onSelectTranslation = quranViewModel::selectPrimaryTranslation,
                            onToggleTransliteration = quranViewModel::toggleTransliteration,
                            onToggleAudio = quranViewModel::toggleVerseAudio,
                            onRetryLoad = quranViewModel::loadInitialData
                        )
                        NoorTopLevelDestination.ACCESSIBILITY -> SettingsScreen(
                            language = uiState.language,
                            darkTheme = uiState.darkTheme,
                            textScale = uiState.textScale,
                            settingsUiState = settingsUiState,
                            widthSizeClass = widthSizeClass,
                            onSelectLanguage = dashboardViewModel::selectLanguage,
                            onToggleTheme = dashboardViewModel::toggleTheme,
                            onSelectTextScale = dashboardViewModel::selectTextScale,
                            onCheckForUpdates = settingsViewModel::checkForUpdates,
                            onDownloadUpdate = settingsViewModel::downloadUpdate,
                            onCancelDownload = settingsViewModel::cancelDownload,
                            onBuildInstallIntent = settingsViewModel::buildInstallIntentOrRequestPermission,
                            onInstallerReturned = settingsViewModel::onInstallerReturned
                        )
                        else -> DashboardScreen(
                            uiState = uiState,
                            widthSizeClass = widthSizeClass,
                            onIncrementTasbeeh = dashboardViewModel::incrementTasbeeh,
                            onResetTasbeeh = dashboardViewModel::resetTasbeeh,
                            onSelectNextAyah = {
                                val nextIndex = (uiState.selectedAyahIndex + 1) % uiState.verses.size
                                dashboardViewModel.selectAyah(nextIndex)
                            },
                            onPermissionResult = dashboardViewModel::onPermissionResult,
                            onRefreshGps = dashboardViewModel::refreshIfPermitted,
                            onSelectManualCountry = dashboardViewModel::selectManualCountry,
                            onSelectManualCity = dashboardViewModel::selectManualCity,
                            onSelectCalculationMethod = dashboardViewModel::selectCalculationMethod,
                            onSelectAsrSchool = dashboardViewModel::selectAsrSchool
                        )
                    }
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        if (::dashboardViewModel.isInitialized) {
            dashboardViewModel.refreshOnResume()
        }
    }
}
