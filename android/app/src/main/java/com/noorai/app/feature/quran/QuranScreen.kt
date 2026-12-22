package com.noorai.app.feature.quran

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.noorai.app.core.data.QuranAssetRepository
import com.noorai.app.core.designsystem.LocalNoorColors
import com.noorai.app.core.designsystem.indoPakArabicTextStyle
import com.noorai.app.core.model.ContentSourceType
import com.noorai.app.core.model.QuranBookmark
import com.noorai.app.core.model.QuranDataset
import com.noorai.app.core.model.QuranTranslationLanguage
import com.noorai.app.core.model.QuranTranslationOption
import com.noorai.app.core.model.QuranVerseFull
import com.noorai.app.core.ui.NoorLargeActionButton
import com.noorai.app.core.ui.NoorSectionHeading
import com.noorai.app.core.ui.NoorSourceAttributionLine
import com.noorai.app.core.ui.NoorSurfaceCard

private fun resolveTranslationText(
    verse: QuranVerseFull,
    option: QuranTranslationOption
): String = when (option) {
    QuranTranslationOption.UR_MAUDUDI -> verse.urMaududi
    QuranTranslationOption.UR_JALANDHRY -> verse.urJalandhry
    QuranTranslationOption.EN_SAHIH -> verse.enSahih
    QuranTranslationOption.EN_YUSUF_ALI -> verse.enYusufAli
    QuranTranslationOption.AR_MUYASSAR -> verse.arMuyassar
}

@Composable
fun QuranScreen(
    uiState: QuranReaderUiState,
    widthSizeClass: WindowWidthSizeClass,
    onSelectTab: (QuranBrowseTab) -> Unit,
    onSearchQueryChange: (String) -> Unit,
    onOpenSurah: (Int, Int) -> Unit,
    onOpenJuz: (Int) -> Unit,
    onOpenMushafPage: (Int) -> Unit,
    onSelectReaderMode: (QuranReaderMode) -> Unit,
    onCommitMushafScrollProgress: (Int, Int, Int?, Int?) -> Unit,
    onToggleFullPageMushaf: () -> Unit,
    onSelectMushafVerse: (QuranVerseFull) -> Unit,
    onSetMushafTranslationSheetOpen: (Boolean) -> Unit,
    onResumeReading: () -> Unit,
    onCloseReader: () -> Unit,
    onToggleBookmark: (QuranVerseFull) -> Unit,
    onMarkLastRead: (QuranVerseFull) -> Unit,
    onUpdateArabicFontSize: (Int) -> Unit,
    onUpdateTranslationFontSize: (Int) -> Unit,
    onSetTranslationVisible: (Boolean) -> Unit,
    onSelectTranslationLanguage: (QuranTranslationLanguage) -> Unit,
    onSelectTranslation: (QuranTranslationOption) -> Unit,
    onToggleTransliteration: () -> Unit,
    onToggleAudio: (QuranVerseFull) -> Unit,
    onRetryLoad: () -> Unit,
    modifier: Modifier = Modifier
) {
    val horizontalPadding = if (widthSizeClass == WindowWidthSizeClass.Compact) 16.dp else 28.dp

    when (val dsState = uiState.datasetState) {
        is QuranDatasetState.Loading -> {
            Column(
                modifier = modifier.fillMaxSize().padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                CircularProgressIndicator()
                Spacer(modifier = Modifier.height(12.dp))
                Text("Loading bundled 114-Surah Indo-Pak Quran dataset...")
            }
        }
        is QuranDatasetState.Error -> {
            Column(
                modifier = modifier.fillMaxSize().padding(24.dp),
                verticalArrangement = Arrangement.Center
            ) {
                NoorSurfaceCard {
                    NoorSectionHeading("Unable to load Quran dataset", dsState.message)
                    NoorLargeActionButton(label = "Retry", onClick = onRetryLoad)
                }
            }
        }
        is QuranDatasetState.Ready -> {
            if (uiState.isReaderOpen && uiState.readerMode == QuranReaderMode.MUSHAF_13_PROTOTYPE) {
                Column(modifier = modifier.fillMaxSize()) {
                    if (!uiState.isFullPageMushaf) {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = horizontalPadding, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    IconButton(
                                        onClick = onCloseReader,
                                        modifier = Modifier.heightIn(min = 48.dp)
                                    ) {
                                        Icon(
                                            Icons.AutoMirrored.Rounded.ArrowBack,
                                            contentDescription = "Back to index"
                                        )
                                    }
                                    Text(
                                        text = "13-Line Mushaf (Prototype)",
                                        style = MaterialTheme.typography.titleMedium
                                    )
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    FilterChip(
                                        selected = false,
                                        onClick = { onSelectReaderMode(QuranReaderMode.VERSE_READER) },
                                        label = { Text("Ayahs") }
                                    )
                                    FilterChip(
                                        selected = false,
                                        onClick = { onSelectReaderMode(QuranReaderMode.VERSE_BY_VERSE) },
                                        label = { Text("Single") }
                                    )
                                }
                            }
                            SurahAndAyahJumpBar(
                                dataset = dsState.dataset,
                                activeSurahNumber = uiState.activeSurahNumber,
                                activeAyahNumber = uiState.activeAyahNumber,
                                onSelectSurahAyah = onOpenSurah,
                                modifier = Modifier.padding(horizontal = horizontalPadding, vertical = 4.dp)
                            )
                        }
                    }
                    MushafPageContent(
                        dataset = dsState.dataset,
                        uiState = uiState,
                        horizontalPadding = horizontalPadding,
                        onCommitScrollProgress = onCommitMushafScrollProgress,
                        onUpdateArabicFontSize = onUpdateArabicFontSize,
                        onToggleFullPage = onToggleFullPageMushaf,
                        onSelectVerse = onSelectMushafVerse,
                        onSetTranslationSheetOpen = onSetMushafTranslationSheetOpen,
                        onSelectTranslationLanguage = onSelectTranslationLanguage,
                        onSelectTranslation = onSelectTranslation,
                        onToggleBookmark = onToggleBookmark,
                        onToggleAudio = onToggleAudio,
                        modifier = Modifier.weight(1f)
                    )
                }
            } else if (uiState.isReaderOpen) {
                QuranReaderContent(
                    dataset = dsState.dataset,
                    uiState = uiState,
                    horizontalPadding = horizontalPadding,
                    onBack = onCloseReader,
                    onOpenSurah = onOpenSurah,
                    onSelectReaderMode = onSelectReaderMode,
                    onToggleBookmark = onToggleBookmark,
                    onMarkLastRead = onMarkLastRead,
                    onUpdateArabicFontSize = onUpdateArabicFontSize,
                    onUpdateTranslationFontSize = onUpdateTranslationFontSize,
                    onSetTranslationVisible = onSetTranslationVisible,
                    onSelectTranslationLanguage = onSelectTranslationLanguage,
                    onSelectTranslation = onSelectTranslation,
                    onToggleTransliteration = onToggleTransliteration,
                    onToggleAudio = onToggleAudio,
                    modifier = modifier
                )
            } else {
                QuranDirectoryContent(
                    dataset = dsState.dataset,
                    uiState = uiState,
                    horizontalPadding = horizontalPadding,
                    onSelectTab = onSelectTab,
                    onSearchQueryChange = onSearchQueryChange,
                    onOpenSurah = onOpenSurah,
                    onOpenJuz = onOpenJuz,
                    onOpenMushafPage = onOpenMushafPage,
                    onResumeReading = onResumeReading,
                    modifier = modifier
                )
            }
        }
    }
}

@Composable
private fun QuranDirectoryContent(
    dataset: QuranDataset,
    uiState: QuranReaderUiState,
    horizontalPadding: androidx.compose.ui.unit.Dp,
    onSelectTab: (QuranBrowseTab) -> Unit,
    onSearchQueryChange: (String) -> Unit,
    onOpenSurah: (Int, Int) -> Unit,
    onOpenJuz: (Int) -> Unit,
    onOpenMushafPage: (Int) -> Unit,
    onResumeReading: () -> Unit,
    modifier: Modifier = Modifier
) {
    val repoStub = remember { QuranAssetRepository { throw UnsupportedOperationException() } }
    val matchingSurahs = remember(dataset, uiState.searchQuery) {
        repoStub.searchSurahs(dataset, uiState.searchQuery)
    }
    val matchingVerses = remember(dataset, uiState.searchQuery, uiState.primaryTranslation) {
        repoStub.searchVerses(dataset, uiState.searchQuery, uiState.primaryTranslation, limit = 30)
    }
    val resumeSurah = dataset.surahs.firstOrNull { it.number == uiState.readingProgress.lastSurah }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = horizontalPadding, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            NoorSectionHeading(
                title = "Al-Qur'an al-Kareem · برصغیری رسم الخط",
                subtitle = "${dataset.surahs.size} Surahs · ${dataset.juzList.size} Juz · ${dataset.verses.size} Verses · 100% Free & Offline · ${dataset.arabicFontName}"
            )
        }

        item {
            NoorSurfaceCard {
                val hasSaved = uiState.readingProgress.hasSavedProgress
                val labelSurah = resumeSurah?.englishName ?: "Al-Fatihah"
                Text(
                    text = if (hasSaved) {
                        "Continue Reading · $labelSurah (${uiState.readingProgress.lastSurah}:${uiState.readingProgress.lastAyah})"
                    } else {
                        "Begin Quran Reading · Surah Al-Fatihah"
                    },
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    text = if (hasSaved) {
                        "Juz ${uiState.readingProgress.lastJuz} · Ref. Page ${uiState.readingProgress.lastPage} · Saved offline"
                    } else {
                        "Opens continuous Mushaf from Ref. Page 1 and automatically remembers where you pause"
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                NoorLargeActionButton(
                    label = if (hasSaved) {
                        "Continue from ${uiState.readingProgress.lastSurah}:${uiState.readingProgress.lastAyah}"
                    } else {
                        "Open Continuous Mushaf (Page 1)"
                    },
                    onClick = onResumeReading
                )
            }
        }

        item {
            NoorSurfaceCard {
                Text(
                    text = "Traditional 13-Line Mushaf (Visual Prototype)",
                    style = MaterialTheme.typography.titleMedium,
                    color = LocalNoorColors.current.gold
                )
                Text(
                    text = "Al-Baqarah Opening Page (Ref. Page 2) · Arabic Mushaf parchment view with optional selected-verse translation.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                NoorLargeActionButton(
                    label = "Open Al-Baqarah (Ref. Page 2)",
                    onClick = { onOpenMushafPage(2) }
                )
            }
        }

        item {
            OutlinedTextField(
                value = uiState.searchQuery,
                onValueChange = onSearchQueryChange,
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                label = { Text("Search Surah name, number, translation, or 2:255") }
            )
        }

        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = uiState.activeTab == QuranBrowseTab.SURAHS,
                    onClick = { onSelectTab(QuranBrowseTab.SURAHS) },
                    label = { Text("Surahs (${dataset.surahs.size})") }
                )
                FilterChip(
                    selected = uiState.activeTab == QuranBrowseTab.JUZ,
                    onClick = { onSelectTab(QuranBrowseTab.JUZ) },
                    label = { Text("Juz (${dataset.juzList.size})") }
                )
                FilterChip(
                    selected = uiState.activeTab == QuranBrowseTab.BOOKMARKS,
                    onClick = { onSelectTab(QuranBrowseTab.BOOKMARKS) },
                    label = { Text("Bookmarks (${uiState.bookmarks.size})") }
                )
            }
        }

        if (uiState.searchQuery.trim().length >= 2 && matchingVerses.isNotEmpty()) {
            item {
                Text(
                    text = "Matching Verses (${matchingVerses.size})",
                    style = MaterialTheme.typography.titleMedium
                )
            }
            items(matchingVerses, key = { "search_${it.id}" }) { verse ->
                NoorSurfaceCard {
                    Text("Quran ${verse.surah}:${verse.ayah} · Juz ${verse.juz}", style = MaterialTheme.typography.labelMedium)
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                        Text(
                            text = verse.arabic,
                            style = indoPakArabicTextStyle(
                                fontSizeSp = 24,
                                lineHeightSp = 44,
                                textAlign = TextAlign.Right
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    if (uiState.translationVisible) {
                        val transText = resolveTranslationText(verse, uiState.primaryTranslation)
                        val transDir = if (uiState.primaryTranslation.isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr
                        CompositionLocalProvider(LocalLayoutDirection provides transDir) {
                            Text(
                                text = transText,
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    textDirection = if (uiState.primaryTranslation.isRtl) TextDirection.Rtl else TextDirection.Ltr
                                ),
                                textAlign = if (uiState.primaryTranslation.isRtl) TextAlign.Right else TextAlign.Left,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                    OutlinedButton(onClick = { onOpenSurah(verse.surah, verse.ayah) }) {
                        Text("Open in Reader")
                    }
                }
            }
        }

        when (uiState.activeTab) {
            QuranBrowseTab.SURAHS -> {
                if (matchingSurahs.isEmpty()) {
                    item {
                        NoorSurfaceCard {
                            Text("No Surahs matched \"${uiState.searchQuery}\".")
                        }
                    }
                } else {
                    items(matchingSurahs, key = { "surah_${it.number}" }) { surah ->
                        NoorSurfaceCard {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = "${surah.number}. ${surah.englishName} (${surah.englishNameTranslation})",
                                        style = MaterialTheme.typography.titleMedium
                                    )
                                    Text(
                                        text = "${surah.revelationType} · ${surah.numberOfAyahs} Ayahs · Juz ${surah.juzStart}",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                    Text(
                                        text = surah.nameArabic,
                                        style = MaterialTheme.typography.titleLarge,
                                        color = LocalNoorColors.current.gold,
                                        textAlign = TextAlign.Right
                                    )
                                }
                            }
                            NoorLargeActionButton(
                                label = "Read Surah",
                                onClick = { onOpenSurah(surah.number, 1) }
                            )
                        }
                    }
                }
            }
            QuranBrowseTab.JUZ -> {
                items(dataset.juzList, key = { "juz_${it.juz}" }) { juz ->
                    NoorSurfaceCard {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Juz ${juz.juz} · ${juz.startSurahNameEn}", style = MaterialTheme.typography.titleMedium)
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                Text(
                                    text = juz.startSurahNameAr,
                                    style = MaterialTheme.typography.titleMedium.copy(
                                        textDirection = TextDirection.Rtl
                                    ),
                                    color = LocalNoorColors.current.gold,
                                    textAlign = TextAlign.Right
                                )
                            }
                        }
                        Text(
                            text = "${juz.startSurah}:${juz.startAyah} to ${juz.endSurah}:${juz.endAyah} · ${juz.verseCount} verses",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        NoorLargeActionButton(
                            label = "Read Juz ${juz.juz}",
                            onClick = { onOpenJuz(juz.juz) }
                        )
                    }
                }
            }
            QuranBrowseTab.BOOKMARKS -> {
                if (uiState.bookmarks.isEmpty()) {
                    item {
                        NoorSurfaceCard {
                            Text("No bookmarks saved yet. Tap the bookmark button on any verse while reading.")
                        }
                    }
                } else {
                    items(uiState.bookmarks, key = { "${it.surah}_${it.ayah}" }) { bookmark ->
                        BookmarkRowCard(bookmark = bookmark, onOpen = { onOpenSurah(bookmark.surah, bookmark.ayah) })
                    }
                }
            }
        }
    }
}

@Composable
private fun BookmarkRowCard(bookmark: QuranBookmark, onOpen: () -> Unit) {
    NoorSurfaceCard {
        Text(
            text = "${bookmark.surahNameEn} · ${bookmark.surah}:${bookmark.ayah}",
            style = MaterialTheme.typography.titleMedium
        )
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
            Text(
                text = bookmark.surahNameAr,
                style = MaterialTheme.typography.titleLarge,
                color = LocalNoorColors.current.gold,
                textAlign = TextAlign.Right,
                modifier = Modifier.fillMaxWidth()
            )
        }
        NoorLargeActionButton(label = "Jump to Verse", onClick = onOpen)
    }
}

@Composable
private fun SurahAndAyahJumpBar(
    dataset: QuranDataset,
    activeSurahNumber: Int,
    activeAyahNumber: Int,
    onSelectSurahAyah: (Int, Int) -> Unit,
    modifier: Modifier = Modifier
) {
    var surahMenuExpanded by remember { mutableStateOf(false) }
    var ayahMenuExpanded by remember { mutableStateOf(false) }
    val activeSurah = dataset.surahs.firstOrNull { it.number == activeSurahNumber }
        ?: dataset.surahs.firstOrNull()
    val maxAyahs = activeSurah?.numberOfAyahs ?: 1

    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        androidx.compose.foundation.layout.Box(modifier = Modifier.weight(1f)) {
            OutlinedButton(
                onClick = { surahMenuExpanded = true },
                modifier = Modifier.fillMaxWidth().heightIn(min = 44.dp)
            ) {
                Text(
                    text = activeSurah?.let { "${it.number}. ${it.englishName}" } ?: "Select Surah",
                    maxLines = 1
                )
            }
            DropdownMenu(
                expanded = surahMenuExpanded,
                onDismissRequest = { surahMenuExpanded = false },
                modifier = Modifier.heightIn(max = 360.dp)
            ) {
                dataset.surahs.forEach { surah ->
                    DropdownMenuItem(
                        text = {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "${surah.number}. ${surah.englishName} (${surah.numberOfAyahs})",
                                    modifier = Modifier.weight(1f),
                                    maxLines = 1
                                )
                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                    Text(
                                        text = surah.nameArabic,
                                        style = MaterialTheme.typography.bodyMedium.copy(
                                            textDirection = TextDirection.Rtl
                                        ),
                                        color = LocalNoorColors.current.gold,
                                        textAlign = TextAlign.Right
                                    )
                                }
                            }
                        },
                        onClick = {
                            surahMenuExpanded = false
                            onSelectSurahAyah(surah.number, 1)
                        }
                    )
                }
            }
        }

        androidx.compose.foundation.layout.Box {
            OutlinedButton(
                onClick = { ayahMenuExpanded = true },
                modifier = Modifier.heightIn(min = 44.dp)
            ) {
                Text("Ayah ${activeAyahNumber.coerceIn(1, maxAyahs)}")
            }
            DropdownMenu(
                expanded = ayahMenuExpanded,
                onDismissRequest = { ayahMenuExpanded = false },
                modifier = Modifier.heightIn(max = 360.dp)
            ) {
                for (num in 1..maxAyahs) {
                    DropdownMenuItem(
                        text = { Text("Ayah $num") },
                        onClick = {
                            ayahMenuExpanded = false
                            onSelectSurahAyah(activeSurah?.number ?: activeSurahNumber, num)
                        }
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun QuranReaderContent(
    dataset: QuranDataset,
    uiState: QuranReaderUiState,
    horizontalPadding: androidx.compose.ui.unit.Dp,
    onBack: () -> Unit,
    onOpenSurah: (Int, Int) -> Unit,
    onSelectReaderMode: (QuranReaderMode) -> Unit,
    onToggleBookmark: (QuranVerseFull) -> Unit,
    onMarkLastRead: (QuranVerseFull) -> Unit,
    onUpdateArabicFontSize: (Int) -> Unit,
    onUpdateTranslationFontSize: (Int) -> Unit,
    onSetTranslationVisible: (Boolean) -> Unit,
    onSelectTranslationLanguage: (QuranTranslationLanguage) -> Unit,
    onSelectTranslation: (QuranTranslationOption) -> Unit,
    onToggleTransliteration: () -> Unit,
    onToggleAudio: (QuranVerseFull) -> Unit,
    modifier: Modifier = Modifier
) {
    val verses = remember(dataset, uiState.readingScope, uiState.activeSurahNumber, uiState.activeJuzNumber) {
        if (uiState.readingScope == QuranReadingScope.SURAH) {
            dataset.verses.filter { it.surah == uiState.activeSurahNumber }
        } else {
            dataset.verses.filter { it.juz == uiState.activeJuzNumber }
        }
    }
    val activeSurah = dataset.surahs.firstOrNull { it.number == uiState.activeSurahNumber }
    val editionsForLanguage = remember(uiState.primaryTranslation.languageGroup) {
        QuranTranslationOption.entries.filter {
            it.languageGroup == uiState.primaryTranslation.languageGroup
        }
    }
    val isSingleVerseMode = uiState.readerMode == QuranReaderMode.VERSE_BY_VERSE
    val activeVerseIdx = remember(verses, uiState.activeSurahNumber, uiState.activeAyahNumber) {
        verses.indexOfFirst {
            it.surah == uiState.activeSurahNumber && it.ayah == uiState.activeAyahNumber
        }.coerceAtLeast(0)
    }
    val displayedVerses = if (isSingleVerseMode && verses.isNotEmpty()) {
        listOf(verses[activeVerseIdx])
    } else {
        verses
    }
    val listState = rememberLazyListState()
    val hasBismillahCard =
        uiState.readingScope == QuranReadingScope.SURAH &&
            uiState.activeSurahNumber != 1 &&
            uiState.activeSurahNumber != 9

    LaunchedEffect(uiState.verseScrollToken, isSingleVerseMode) {
        if (!isSingleVerseMode && verses.isNotEmpty()) {
            val headerOffset = if (hasBismillahCard) 3 else 2
            val targetIdx = headerOffset + activeVerseIdx
            listState.scrollToItem(targetIdx.coerceAtLeast(0))
        }
    }

    LazyColumn(
        state = listState,
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = horizontalPadding, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        IconButton(onClick = onBack, modifier = Modifier.heightIn(min = 48.dp)) {
                            Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back to index")
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (uiState.readingScope == QuranReadingScope.SURAH && activeSurah != null) {
                                    "${activeSurah.number}. ${activeSurah.englishName}"
                                } else {
                                    "Juz ${uiState.activeJuzNumber}"
                                },
                                style = MaterialTheme.typography.titleLarge
                            )
                            Text(
                                text = if (uiState.readingScope == QuranReadingScope.SURAH && activeSurah != null) {
                                    "${activeSurah.revelationType} · ${activeSurah.numberOfAyahs} Ayahs · ${dataset.arabicFontName}"
                                } else {
                                    "${verses.size} Verses · ${dataset.arabicFontName}"
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        if (uiState.readingScope == QuranReadingScope.SURAH && activeSurah != null) {
                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                Text(
                                    text = activeSurah.nameArabic,
                                    style = MaterialTheme.typography.titleLarge.copy(
                                        textDirection = TextDirection.Rtl
                                    ),
                                    color = LocalNoorColors.current.gold,
                                    textAlign = TextAlign.Right
                                )
                            }
                        }
                    }
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    FilterChip(
                        selected = false,
                        onClick = { onSelectReaderMode(QuranReaderMode.MUSHAF_13_PROTOTYPE) },
                        label = { Text("13-Line Mushaf") }
                    )
                    FilterChip(
                        selected = uiState.readerMode == QuranReaderMode.VERSE_READER,
                        onClick = { onSelectReaderMode(QuranReaderMode.VERSE_READER) },
                        label = { Text("Continuous Ayahs") }
                    )
                    FilterChip(
                        selected = uiState.readerMode == QuranReaderMode.VERSE_BY_VERSE,
                        onClick = { onSelectReaderMode(QuranReaderMode.VERSE_BY_VERSE) },
                        label = { Text("Single Ayah") }
                    )
                }

                SurahAndAyahJumpBar(
                    dataset = dataset,
                    activeSurahNumber = uiState.activeSurahNumber,
                    activeAyahNumber = uiState.activeAyahNumber,
                    onSelectSurahAyah = onOpenSurah
                )

                if (uiState.readingScope == QuranReadingScope.SURAH) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        OutlinedButton(
                            enabled = uiState.activeSurahNumber > 1,
                            onClick = { onOpenSurah(uiState.activeSurahNumber - 1, 1) }
                        ) {
                            Text("Prev Surah")
                        }
                        OutlinedButton(
                            enabled = uiState.activeSurahNumber < 114,
                            onClick = { onOpenSurah(uiState.activeSurahNumber + 1, 1) }
                        ) {
                            Text("Next Surah")
                        }
                    }
                }
            }
        }

        // Independent Translation Visibility, Language Selector & Font Size Controls
        item {
            NoorSurfaceCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (uiState.translationVisible) "Show Translation" else "Arabic Only (Translation Hidden)",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = if (uiState.translationVisible) {
                                "${uiState.primaryTranslation.displayName} · ${uiState.primaryTranslation.sourceAttribution}"
                            } else {
                                "Traditional Indo-Pak Arabic Mushaf text only"
                            },
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(
                        checked = uiState.translationVisible,
                        onCheckedChange = onSetTranslationVisible
                    )
                }

                if (uiState.translationVisible) {
                    HorizontalDivider(color = LocalNoorColors.current.hairline)
                    Text("Translation Language", style = MaterialTheme.typography.labelLarge)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        QuranTranslationLanguage.entries.forEach { lang ->
                            FilterChip(
                                selected = uiState.primaryTranslation.languageGroup == lang,
                                onClick = { onSelectTranslationLanguage(lang) },
                                label = { Text(lang.label) }
                            )
                        }
                    }

                    if (editionsForLanguage.size > 1) {
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            editionsForLanguage.forEach { edition ->
                                FilterChip(
                                    selected = uiState.primaryTranslation == edition,
                                    onClick = { onSelectTranslation(edition) },
                                    label = { Text(edition.displayName) }
                                )
                            }
                        }
                    }

                    Text("Translation Size: ${uiState.translationFontSizeSp}sp", style = MaterialTheme.typography.labelLarge)
                    Slider(
                        value = uiState.translationFontSizeSp.toFloat(),
                        onValueChange = { onUpdateTranslationFontSize(it.toInt()) },
                        valueRange = 13f..28f
                    )
                }

                HorizontalDivider(color = LocalNoorColors.current.hairline)
                Text("Arabic Indo-Pak Size: ${uiState.arabicFontSizeSp}sp", style = MaterialTheme.typography.labelLarge)
                Slider(
                    value = uiState.arabicFontSizeSp.toFloat(),
                    onValueChange = { onUpdateArabicFontSize(it.toInt()) },
                    valueRange = 22f..46f
                )

                OutlinedButton(onClick = onToggleTransliteration) {
                    Text("Transliteration: ${if (uiState.showTransliteration) "On" else "Off"}")
                }

                if (uiState.audioError != null) {
                    Text(
                        text = uiState.audioError,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }

        if (uiState.readingScope == QuranReadingScope.SURAH && uiState.activeSurahNumber != 1 && uiState.activeSurahNumber != 9) {
            item {
                NoorSurfaceCard {
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                        Text(
                            text = QuranAssetRepository.INDOPAK_BISMILLAH,
                            style = indoPakArabicTextStyle(
                                fontSizeSp = (uiState.arabicFontSizeSp - 2).coerceAtLeast(20),
                                lineHeightSp = (uiState.arabicFontSizeSp * 1.9f).toInt(),
                                textAlign = TextAlign.Center,
                                color = LocalNoorColors.current.gold
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }

        items(displayedVerses, key = { it.id }) { verse ->
            val isBookmarked = uiState.bookmarks.any { it.surah == verse.surah && it.ayah == verse.ayah }
            val isPlaying = uiState.playingVerseGlobalId == verse.id

            NoorSurfaceCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    NoorSourceAttributionLine(
                        sourceType = ContentSourceType.QURAN_PRIMARY,
                        citation = "Quran ${verse.surah}:${verse.ayah} · Juz ${verse.juz} · Page ${verse.page}"
                    )
                    Row {
                        IconButton(onClick = { onToggleAudio(verse) }) {
                            Icon(
                                imageVector = if (isPlaying) Icons.Rounded.Stop else Icons.Rounded.PlayArrow,
                                contentDescription = if (isPlaying) "Stop recitation" else "Play recitation"
                            )
                        }
                        IconButton(onClick = { onToggleBookmark(verse) }) {
                            Icon(
                                imageVector = if (isBookmarked) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                                contentDescription = "Bookmark verse"
                            )
                        }
                    }
                }

                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Text(
                        text = verse.arabic,
                        style = indoPakArabicTextStyle(
                            fontSizeSp = uiState.arabicFontSizeSp,
                            lineHeightSp = (uiState.arabicFontSizeSp * 2.1f).toInt(),
                            textAlign = TextAlign.Right
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                if (uiState.showTransliteration) {
                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                        Text(
                            text = verse.transliteration,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                }

                if (uiState.translationVisible) {
                    val translationText = resolveTranslationText(verse, uiState.primaryTranslation)

                    val dir = if (uiState.primaryTranslation.isRtl) LayoutDirection.Rtl else LayoutDirection.Ltr
                    CompositionLocalProvider(LocalLayoutDirection provides dir) {
                        Text(
                            text = translationText,
                            style = TextStyle(
                                fontSize = uiState.translationFontSizeSp.sp,
                                lineHeight = (uiState.translationFontSizeSp * 1.75f).sp,
                                textAlign = if (uiState.primaryTranslation.isRtl) TextAlign.Right else TextAlign.Left,
                                textDirection = if (uiState.primaryTranslation.isRtl) TextDirection.Rtl else TextDirection.Ltr
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                OutlinedButton(onClick = { onMarkLastRead(verse) }) {
                    Text("Set Last Read Position")
                }
            }
        }

        if (isSingleVerseMode && verses.isNotEmpty()) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedButton(
                        enabled = activeVerseIdx > 0,
                        onClick = {
                            val prev = verses[(activeVerseIdx - 1).coerceAtLeast(0)]
                            onMarkLastRead(prev)
                        }
                    ) {
                        Text("Previous Ayah")
                    }
                    Text(
                        text = "${activeVerseIdx + 1} / ${verses.size}",
                        style = MaterialTheme.typography.labelLarge
                    )
                    OutlinedButton(
                        enabled = activeVerseIdx < verses.lastIndex,
                        onClick = {
                            val next = verses[(activeVerseIdx + 1).coerceAtMost(verses.lastIndex)]
                            onMarkLastRead(next)
                        }
                    ) {
                        Text("Next Ayah")
                    }
                }
            }
        }
    }
}
