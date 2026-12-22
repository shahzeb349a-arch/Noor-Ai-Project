package com.noorai.app.feature.quran

import android.app.Application
import android.media.AudioAttributes
import android.media.MediaPlayer
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.noorai.app.core.data.QuranAssetRepository
import com.noorai.app.core.data.QuranUserPreferencesStore
import com.noorai.app.core.model.QuranBookmark
import com.noorai.app.core.model.QuranDataset
import com.noorai.app.core.model.QuranReadingProgress
import com.noorai.app.core.model.QuranReciterOption
import com.noorai.app.core.model.QuranTranslationLanguage
import com.noorai.app.core.model.QuranTranslationOption
import com.noorai.app.core.model.QuranVerseFull
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class QuranBrowseTab {
    SURAHS,
    JUZ,
    BOOKMARKS
}

enum class QuranReadingScope {
    SURAH,
    JUZ
}

enum class QuranReaderMode {
    VERSE_READER,
    VERSE_BY_VERSE,
    MUSHAF_13_PROTOTYPE
}

sealed interface QuranDatasetState {
    data object Loading : QuranDatasetState
    data class Ready(val dataset: QuranDataset) : QuranDatasetState
    data class Error(val message: String) : QuranDatasetState
}

data class QuranReaderUiState(
    val datasetState: QuranDatasetState = QuranDatasetState.Loading,
    val activeTab: QuranBrowseTab = QuranBrowseTab.SURAHS,
    val isReaderOpen: Boolean = true,
    val readerMode: QuranReaderMode = QuranReaderMode.MUSHAF_13_PROTOTYPE,
    val readingScope: QuranReadingScope = QuranReadingScope.SURAH,
    val activeSurahNumber: Int = 1,
    val activeAyahNumber: Int = 1,
    val activeJuzNumber: Int = 1,
    val activePageNumber: Int = 1,
    val verseScrollToken: Int = 0,
    val restoreScrollOffsetPx: Int = 0,
    val mushafRestoreToken: Int = 0,
    val isFullPageMushaf: Boolean = false,
    val selectedMushafVerseKey: String? = null,
    val isMushafTranslationSheetOpen: Boolean = false,
    val searchQuery: String = "",
    val arabicFontSizeSp: Int = 30,
    val translationFontSizeSp: Int = 16,
    val translationVisible: Boolean = true,
    val showTransliteration: Boolean = false,
    val primaryTranslation: QuranTranslationOption = QuranTranslationOption.UR_MAUDUDI,
    val selectedReciter: QuranReciterOption = QuranReciterOption.ALAFASY,
    val playingVerseGlobalId: Int? = null,
    val audioError: String? = null,
    val bookmarks: List<QuranBookmark> = emptyList(),
    val readingProgress: QuranReadingProgress = QuranReadingProgress()
)

class QuranViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = QuranAssetRepository(application)
    private val preferencesStore = QuranUserPreferencesStore(application)
    private var mediaPlayer: MediaPlayer? = null

    private val _uiState = MutableStateFlow(QuranReaderUiState())
    val uiState: StateFlow<QuranReaderUiState> = _uiState.asStateFlow()

    init {
        loadInitialData()
    }

    fun loadInitialData() {
        _uiState.update { it.copy(datasetState = QuranDatasetState.Loading) }
        viewModelScope.launch {
            val saved = preferencesStore.savedState.first()
            repository.loadCompleteQuran()
                .onSuccess { dataset ->
                    val savedMode = when {
                        saved.progress.hasSavedProgress && saved.progress.lastReaderMode == "VERSE_BY_VERSE" ->
                            QuranReaderMode.VERSE_BY_VERSE
                        saved.progress.hasSavedProgress && saved.progress.lastReaderMode == "VERSE_READER" ->
                            QuranReaderMode.VERSE_READER
                        else ->
                            QuranReaderMode.MUSHAF_13_PROTOTYPE
                    }
                    _uiState.update {
                        it.copy(
                            datasetState = QuranDatasetState.Ready(dataset),
                            readerMode = savedMode,
                            activeSurahNumber = saved.progress.lastSurah,
                            activeAyahNumber = saved.progress.lastAyah,
                            activeJuzNumber = saved.progress.lastJuz,
                            activePageNumber = saved.progress.lastPage,
                            verseScrollToken = it.verseScrollToken + 1,
                            restoreScrollOffsetPx = saved.progress.scrollOffsetPx,
                            mushafRestoreToken = it.mushafRestoreToken + 1,
                            selectedMushafVerseKey = if (saved.progress.hasSavedProgress) {
                                "${saved.progress.lastSurah}:${saved.progress.lastAyah}"
                            } else {
                                null
                            },
                            arabicFontSizeSp = saved.arabicFontSizeSp,
                            translationFontSizeSp = saved.translationFontSizeSp,
                            translationVisible = saved.translationVisible,
                            showTransliteration = saved.showTransliteration,
                            primaryTranslation = saved.primaryTranslation,
                            bookmarks = saved.bookmarks,
                            readingProgress = saved.progress
                        )
                    }
                }
                .onFailure { error ->
                    _uiState.update {
                        it.copy(
                            datasetState = QuranDatasetState.Error(
                                error.message ?: "Unable to load bundled Quran dataset."
                            )
                        )
                    }
                }
        }
    }

    fun selectTab(tab: QuranBrowseTab) {
        _uiState.update { it.copy(activeTab = tab, isReaderOpen = false) }
    }

    fun updateSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun openSurah(surahNumber: Int, scrollToAyah: Int = 1) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset ?: return
        val verses = repository.getVersesForSurah(dataset, surahNumber)
        val targetVerse = verses.firstOrNull { it.ayah == scrollToAyah } ?: verses.firstOrNull() ?: return
        val currentMode = _uiState.value.readerMode
        if (currentMode == QuranReaderMode.MUSHAF_13_PROTOTYPE) {
            openMushafPage(
                pageNumber = targetVerse.page,
                scrollOffsetPx = 0,
                fullPage = false,
                persistImmediately = true,
                targetVerseKey = "${targetVerse.surah}:${targetVerse.ayah}"
            )
            return
        }
        val targetMode = if (currentMode == QuranReaderMode.VERSE_BY_VERSE) {
            QuranReaderMode.VERSE_BY_VERSE
        } else {
            QuranReaderMode.VERSE_READER
        }
        val progress = QuranReadingProgress(
            lastSurah = surahNumber,
            lastAyah = targetVerse.ayah,
            lastJuz = targetVerse.juz,
            lastPage = targetVerse.page,
            scrollOffsetPx = 0,
            lastReaderMode = targetMode.name,
            hasSavedProgress = true
        )
        _uiState.update {
            it.copy(
                isReaderOpen = true,
                readerMode = targetMode,
                readingScope = QuranReadingScope.SURAH,
                activeSurahNumber = surahNumber,
                activeAyahNumber = targetVerse.ayah,
                activeJuzNumber = targetVerse.juz,
                activePageNumber = progress.lastPage,
                verseScrollToken = it.verseScrollToken + 1,
                restoreScrollOffsetPx = 0,
                isFullPageMushaf = false,
                isMushafTranslationSheetOpen = false,
                readingProgress = progress
            )
        }
        viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(progress) }
    }

    fun openJuz(juzNumber: Int) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset ?: return
        val verses = repository.getVersesForJuz(dataset, juzNumber)
        val firstVerse = verses.firstOrNull() ?: return
        val currentMode = _uiState.value.readerMode
        if (currentMode == QuranReaderMode.MUSHAF_13_PROTOTYPE) {
            openMushafPage(
                pageNumber = firstVerse.page,
                scrollOffsetPx = 0,
                fullPage = false,
                persistImmediately = true,
                targetVerseKey = "${firstVerse.surah}:${firstVerse.ayah}"
            )
            return
        }
        val targetMode = if (currentMode == QuranReaderMode.VERSE_BY_VERSE) {
            QuranReaderMode.VERSE_BY_VERSE
        } else {
            QuranReaderMode.VERSE_READER
        }
        val progress = QuranReadingProgress(
            lastSurah = firstVerse.surah,
            lastAyah = firstVerse.ayah,
            lastJuz = juzNumber,
            lastPage = firstVerse.page,
            scrollOffsetPx = 0,
            lastReaderMode = targetMode.name,
            hasSavedProgress = true
        )
        _uiState.update {
            it.copy(
                isReaderOpen = true,
                readerMode = targetMode,
                readingScope = QuranReadingScope.JUZ,
                activeSurahNumber = firstVerse.surah,
                activeAyahNumber = firstVerse.ayah,
                activeJuzNumber = juzNumber,
                activePageNumber = progress.lastPage,
                verseScrollToken = it.verseScrollToken + 1,
                restoreScrollOffsetPx = 0,
                isFullPageMushaf = false,
                isMushafTranslationSheetOpen = false,
                readingProgress = progress
            )
        }
        viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(progress) }
    }

    fun openMushafPage(
        pageNumber: Int = 1,
        scrollOffsetPx: Int = 0,
        fullPage: Boolean = false,
        persistImmediately: Boolean = true,
        targetVerseKey: String? = null
    ) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset ?: return
        stopAudio()
        val clamped = pageNumber.coerceIn(1, QuranAssetRepository.TOTAL_REFERENCE_PAGES)
        val safeOffset = scrollOffsetPx.coerceAtLeast(0)
        val pageVerses = repository.getVersesForPage(dataset, clamped)
        val chosenVerse = targetVerseKey?.let { key ->
            pageVerses.firstOrNull { "${it.surah}:${it.ayah}" == key }
        } ?: pageVerses.firstOrNull()
        val progress = QuranReadingProgress(
            lastSurah = chosenVerse?.surah ?: 1,
            lastAyah = chosenVerse?.ayah ?: 1,
            lastJuz = chosenVerse?.juz ?: 1,
            lastPage = clamped,
            scrollOffsetPx = safeOffset,
            lastReaderMode = "MUSHAF_13_PROTOTYPE",
            hasSavedProgress = persistImmediately || _uiState.value.readingProgress.hasSavedProgress
        )
        _uiState.update {
            it.copy(
                isReaderOpen = true,
                readerMode = QuranReaderMode.MUSHAF_13_PROTOTYPE,
                readingScope = QuranReadingScope.SURAH,
                activeSurahNumber = progress.lastSurah,
                activeAyahNumber = progress.lastAyah,
                activeJuzNumber = progress.lastJuz,
                activePageNumber = clamped,
                restoreScrollOffsetPx = safeOffset,
                mushafRestoreToken = it.mushafRestoreToken + 1,
                isFullPageMushaf = fullPage,
                selectedMushafVerseKey = targetVerseKey ?: it.selectedMushafVerseKey,
                isMushafTranslationSheetOpen = false,
                readingProgress = if (persistImmediately) progress else it.readingProgress
            )
        }
        if (persistImmediately) {
            viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(progress) }
        }
    }

    fun jumpToSurahAndAyah(surahNumber: Int, ayahNumber: Int = 1) {
        openSurah(surahNumber, ayahNumber)
    }

    fun selectReaderMode(mode: QuranReaderMode) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset
        _uiState.update { state ->
            val currentVerse = dataset?.verses?.firstOrNull {
                it.surah == state.activeSurahNumber && it.ayah == state.activeAyahNumber
            }
            val syncedPage = if (mode == QuranReaderMode.MUSHAF_13_PROTOTYPE && dataset != null) {
                currentVerse?.page
                    ?: if (state.readingScope == QuranReadingScope.SURAH) {
                        dataset.surahs.firstOrNull { it.number == state.activeSurahNumber }?.pageStart
                            ?: state.activePageNumber
                    } else {
                        repository.getVersesForJuz(dataset, state.activeJuzNumber).firstOrNull()?.page
                            ?: state.activePageNumber
                    }
            } else {
                state.activePageNumber
            }
            val syncedProgress = state.readingProgress.copy(
                lastReaderMode = mode.name,
                hasSavedProgress = true
            )
            viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(syncedProgress) }
            state.copy(
                readerMode = mode,
                activePageNumber = syncedPage,
                restoreScrollOffsetPx = 0,
                verseScrollToken = if (mode != QuranReaderMode.MUSHAF_13_PROTOTYPE) {
                    state.verseScrollToken + 1
                } else {
                    state.verseScrollToken
                },
                mushafRestoreToken = if (mode == QuranReaderMode.MUSHAF_13_PROTOTYPE) {
                    state.mushafRestoreToken + 1
                } else {
                    state.mushafRestoreToken
                },
                isFullPageMushaf = false,
                selectedMushafVerseKey = currentVerse?.let { "${it.surah}:${it.ayah}" },
                isMushafTranslationSheetOpen = false,
                readingProgress = syncedProgress
            )
        }
    }

    fun commitMushafScrollProgress(
        pageNumber: Int,
        scrollOffsetPx: Int,
        surahNumber: Int? = null,
        ayahNumber: Int? = null
    ) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset ?: return
        val clamped = pageNumber.coerceIn(1, QuranAssetRepository.TOTAL_REFERENCE_PAGES)
        val safeOffset = scrollOffsetPx.coerceAtLeast(0)
        val pageVerses = repository.getVersesForPage(dataset, clamped)
        val resolved = if (surahNumber != null && ayahNumber != null) {
            pageVerses.firstOrNull { it.surah == surahNumber && it.ayah == ayahNumber }
        } else {
            null
        } ?: _uiState.value.selectedMushafVerseKey?.let { key ->
            pageVerses.firstOrNull { "${it.surah}:${it.ayah}" == key }
        } ?: pageVerses.firstOrNull() ?: return

        val current = _uiState.value.readingProgress
        if (current.hasSavedProgress &&
            current.lastPage == clamped &&
            current.scrollOffsetPx == safeOffset &&
            current.lastSurah == resolved.surah &&
            current.lastAyah == resolved.ayah &&
            _uiState.value.activePageNumber == clamped &&
            _uiState.value.restoreScrollOffsetPx == safeOffset
        ) {
            return
        }

        val progress = QuranReadingProgress(
            lastSurah = resolved.surah,
            lastAyah = resolved.ayah,
            lastJuz = resolved.juz,
            lastPage = clamped,
            scrollOffsetPx = safeOffset,
            lastReaderMode = "MUSHAF_13_PROTOTYPE",
            hasSavedProgress = true
        )
        _uiState.update {
            it.copy(
                activeSurahNumber = resolved.surah,
                activeAyahNumber = resolved.ayah,
                activeJuzNumber = resolved.juz,
                activePageNumber = clamped,
                restoreScrollOffsetPx = safeOffset,
                readingProgress = progress
            )
        }
        viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(progress) }
    }

    fun toggleFullPageMushaf() {
        _uiState.update { it.copy(isFullPageMushaf = !it.isFullPageMushaf) }
    }

    fun selectMushafVerse(verse: QuranVerseFull) {
        _uiState.update { state ->
            val currentOffset = state.restoreScrollOffsetPx.coerceAtLeast(0)
            val progress = QuranReadingProgress(
                lastSurah = verse.surah,
                lastAyah = verse.ayah,
                lastJuz = verse.juz,
                lastPage = verse.page,
                scrollOffsetPx = currentOffset,
                lastReaderMode = "MUSHAF_13_PROTOTYPE",
                hasSavedProgress = true
            )
            viewModelScope.launch(NonCancellable) { preferencesStore.saveReadingProgress(progress) }
            state.copy(
                selectedMushafVerseKey = "${verse.surah}:${verse.ayah}",
                activeSurahNumber = verse.surah,
                activeAyahNumber = verse.ayah,
                activeJuzNumber = verse.juz,
                activePageNumber = verse.page,
                readingProgress = progress
            )
        }
    }

    fun setMushafTranslationSheetOpen(open: Boolean) {
        _uiState.update { it.copy(isMushafTranslationSheetOpen = open) }
    }

    fun resumeLastPosition() {
        val last = _uiState.value.readingProgress
        if (!last.hasSavedProgress) {
            openMushafPage(pageNumber = 1, scrollOffsetPx = 0, fullPage = false, persistImmediately = false)
            return
        }
        if (last.lastReaderMode == "VERSE_BY_VERSE") {
            _uiState.update { it.copy(readerMode = QuranReaderMode.VERSE_BY_VERSE) }
            openSurah(last.lastSurah, last.lastAyah)
        } else if (last.lastReaderMode == "VERSE_READER") {
            _uiState.update { it.copy(readerMode = QuranReaderMode.VERSE_READER) }
            openSurah(last.lastSurah, last.lastAyah)
        } else {
            openMushafPage(
                pageNumber = last.lastPage,
                scrollOffsetPx = last.scrollOffsetPx,
                fullPage = false,
                persistImmediately = false,
                targetVerseKey = "${last.lastSurah}:${last.lastAyah}"
            )
        }
    }

    fun closeReader() {
        stopAudio()
        _uiState.update {
            it.copy(
                isReaderOpen = false,
                isFullPageMushaf = false,
                isMushafTranslationSheetOpen = false
            )
        }
    }

    fun markLastReadVerse(verse: QuranVerseFull) {
        val currentMode = _uiState.value.readerMode
        val modeName = if (currentMode == QuranReaderMode.VERSE_BY_VERSE) {
            "VERSE_BY_VERSE"
        } else {
            "VERSE_READER"
        }
        val progress = QuranReadingProgress(
            lastSurah = verse.surah,
            lastAyah = verse.ayah,
            lastJuz = verse.juz,
            lastPage = verse.page,
            scrollOffsetPx = 0,
            lastReaderMode = modeName,
            hasSavedProgress = true
        )
        _uiState.update {
            it.copy(
                activeSurahNumber = verse.surah,
                activeAyahNumber = verse.ayah,
                activeJuzNumber = verse.juz,
                activePageNumber = verse.page,
                readingProgress = progress
            )
        }
        viewModelScope.launch { preferencesStore.saveReadingProgress(progress) }
    }

    fun toggleBookmark(verse: QuranVerseFull) {
        val dataset = (_uiState.value.datasetState as? QuranDatasetState.Ready)?.dataset ?: return
        val surahMeta = dataset.surahs.firstOrNull { it.number == verse.surah } ?: return
        val existing = _uiState.value.bookmarks
        val exists = existing.any { it.surah == verse.surah && it.ayah == verse.ayah }
        val updated = if (exists) {
            existing.filterNot { it.surah == verse.surah && it.ayah == verse.ayah }
        } else {
            listOf(
                QuranBookmark(
                    surah = verse.surah,
                    ayah = verse.ayah,
                    surahNameEn = surahMeta.englishName,
                    surahNameAr = surahMeta.nameArabic,
                    savedAtEpochMs = System.currentTimeMillis()
                )
            ) + existing
        }
        _uiState.update { it.copy(bookmarks = updated) }
        viewModelScope.launch { preferencesStore.saveBookmarks(updated) }
    }

    fun updateArabicFontSize(sizeSp: Int) {
        val clamped = sizeSp.coerceIn(22, 46)
        _uiState.update { it.copy(arabicFontSizeSp = clamped) }
        persistDisplaySettings()
    }

    fun updateTranslationFontSize(sizeSp: Int) {
        val clamped = sizeSp.coerceIn(13, 28)
        _uiState.update { it.copy(translationFontSizeSp = clamped) }
        persistDisplaySettings()
    }

    fun setTranslationVisible(visible: Boolean) {
        _uiState.update { it.copy(translationVisible = visible) }
        persistDisplaySettings()
    }

    fun selectTranslationLanguage(languageGroup: QuranTranslationLanguage) {
        val current = _uiState.value.primaryTranslation
        val nextOption = if (current.languageGroup == languageGroup) {
            current
        } else {
            QuranTranslationOption.entries.first { it.languageGroup == languageGroup }
        }
        _uiState.update {
            it.copy(
                primaryTranslation = nextOption,
                translationVisible = true
            )
        }
        persistDisplaySettings()
    }

    fun selectPrimaryTranslation(option: QuranTranslationOption) {
        _uiState.update {
            it.copy(
                primaryTranslation = option,
                translationVisible = true
            )
        }
        persistDisplaySettings()
    }

    fun toggleTransliteration() {
        _uiState.update { it.copy(showTransliteration = !it.showTransliteration) }
        persistDisplaySettings()
    }

    fun selectReciter(reciter: QuranReciterOption) {
        stopAudio()
        _uiState.update { it.copy(selectedReciter = reciter, audioError = null) }
    }

    fun toggleVerseAudio(verse: QuranVerseFull) {
        if (_uiState.value.playingVerseGlobalId == verse.id) {
            stopAudio()
            return
        }
        stopAudio()
        val url = "${_uiState.value.selectedReciter.baseUrl}/${verse.id}.mp3"
        runCatching {
            val player = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .build()
                )
                setDataSource(url)
                setOnPreparedListener { it.start() }
                setOnCompletionListener {
                    _uiState.update { state -> state.copy(playingVerseGlobalId = null) }
                }
                setOnErrorListener { _, _, _ ->
                    _uiState.update { state ->
                        state.copy(
                            playingVerseGlobalId = null,
                            audioError = "Audio stream unavailable offline or network unreachable. Reading remains available offline."
                        )
                    }
                    true
                }
                prepareAsync()
            }
            mediaPlayer = player
            _uiState.update { it.copy(playingVerseGlobalId = verse.id, audioError = null) }
        }.onFailure {
            _uiState.update {
                it.copy(
                    playingVerseGlobalId = null,
                    audioError = "Audio stream unavailable offline. Reading remains fully functional."
                )
            }
        }
    }

    fun stopAudio() {
        mediaPlayer?.runCatching {
            if (isPlaying) stop()
            release()
        }
        mediaPlayer = null
        _uiState.update { it.copy(playingVerseGlobalId = null) }
    }

    private fun persistDisplaySettings() {
        val s = _uiState.value
        viewModelScope.launch {
            preferencesStore.saveDisplaySettings(
                arabicFontSizeSp = s.arabicFontSizeSp,
                translationFontSizeSp = s.translationFontSizeSp,
                translationVisible = s.translationVisible,
                showTransliteration = s.showTransliteration,
                primaryTranslation = s.primaryTranslation
            )
        }
    }

    override fun onCleared() {
        stopAudio()
        super.onCleared()
    }
}
