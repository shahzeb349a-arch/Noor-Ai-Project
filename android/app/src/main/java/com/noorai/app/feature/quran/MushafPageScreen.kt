package com.noorai.app.feature.quran

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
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
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Book
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.CloseFullscreen
import androidx.compose.material.icons.rounded.OpenInFull
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.withLink
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.noorai.app.core.data.QuranAssetRepository
import com.noorai.app.core.designsystem.indoPakArabicTextStyle
import com.noorai.app.core.model.QuranDataset
import com.noorai.app.core.model.QuranTranslationLanguage
import com.noorai.app.core.model.QuranTranslationOption
import com.noorai.app.core.model.QuranVerseFull
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.distinctUntilChanged

private data class MushafSurahSection(
    val surahNumber: Int,
    val startsHere: Boolean,
    val verses: List<QuranVerseFull>
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun MushafPageContent(
    dataset: QuranDataset,
    uiState: QuranReaderUiState,
    horizontalPadding: Dp,
    onCommitScrollProgress: (pageNumber: Int, scrollOffsetPx: Int, surahNumber: Int?, ayahNumber: Int?) -> Unit,
    onUpdateArabicFontSize: (Int) -> Unit,
    onToggleFullPage: () -> Unit,
    onSelectVerse: (QuranVerseFull) -> Unit,
    onSetTranslationSheetOpen: (Boolean) -> Unit,
    onSelectTranslationLanguage: (QuranTranslationLanguage) -> Unit,
    onSelectTranslation: (QuranTranslationOption) -> Unit,
    onToggleBookmark: (QuranVerseFull) -> Unit,
    onToggleAudio: (QuranVerseFull) -> Unit,
    modifier: Modifier = Modifier
) {
    val pagesByNumber = remember(dataset) {
        dataset.verses.groupBy { it.page }
    }
    val surahsByNumber = remember(dataset) {
        dataset.surahs.associateBy { it.number }
    }

    var isRestoring by remember { mutableStateOf(true) }
    var lastRestoredToken by remember { mutableIntStateOf(-1) }

    val initialPageIndex = (uiState.activePageNumber - 1)
        .coerceIn(0, QuranAssetRepository.TOTAL_REFERENCE_PAGES - 1)
    val listState = rememberLazyListState(
        initialFirstVisibleItemIndex = initialPageIndex,
        initialFirstVisibleItemScrollOffset = uiState.restoreScrollOffsetPx.coerceAtLeast(0)
    )

    LaunchedEffect(uiState.mushafRestoreToken, pagesByNumber.size) {
        if (pagesByNumber.isEmpty()) return@LaunchedEffect
        isRestoring = true
        val targetIndex = (uiState.activePageNumber - 1)
            .coerceIn(0, QuranAssetRepository.TOTAL_REFERENCE_PAGES - 1)
        val targetOffset = uiState.restoreScrollOffsetPx.coerceAtLeast(0)
        if (lastRestoredToken != uiState.mushafRestoreToken) {
            listState.scrollToItem(targetIndex, targetOffset)
            lastRestoredToken = uiState.mushafRestoreToken
        }
        delay(80L)
        isRestoring = false
    }

    val latestCommitCallback by rememberUpdatedState(onCommitScrollProgress)
    val latestSelectedVerseKey by rememberUpdatedState(uiState.selectedMushafVerseKey)

    fun resolveVisibleVerseForPage(pageNum: Int, scrollOffset: Int): Pair<Int?, Int?> {
        val verses = pagesByNumber[pageNum].orEmpty()
        if (verses.isEmpty()) return null to null
        val selected = latestSelectedVerseKey?.let { key ->
            verses.firstOrNull { "${it.surah}:${it.ayah}" == key }
        }
        if (selected != null && scrollOffset <= 24) {
            return selected.surah to selected.ayah
        }
        val visibleItemHeight = listState.layoutInfo.visibleItemsInfo
            .firstOrNull { it.index + 1 == pageNum }
            ?.size
            ?.coerceAtLeast(1) ?: 720
        val ratio = (scrollOffset.toFloat() / visibleItemHeight.toFloat()).coerceIn(0f, 0.99f)
        val estimatedIdx = (ratio * verses.size).toInt().coerceIn(0, verses.lastIndex)
        val estimated = verses[estimatedIdx]
        return estimated.surah to estimated.ayah
    }

    // Save progress automatically after scrolling settles (debounced) without hammering DataStore or overwriting during restore.
    LaunchedEffect(listState) {
        snapshotFlow {
            Triple(
                listState.isScrollInProgress,
                listState.firstVisibleItemIndex,
                listState.firstVisibleItemScrollOffset
            )
        }
            .distinctUntilChanged()
            .collectLatest { (isScrolling, itemIndex, scrollOffset) ->
                if (!isScrolling && !isRestoring) {
                    delay(400L)
                    if (!isRestoring) {
                        val pageNum = itemIndex + 1
                        val (sNum, aNum) = resolveVisibleVerseForPage(pageNum, scrollOffset)
                        latestCommitCallback(pageNum, scrollOffset, sNum, aNum)
                    }
                }
            }
    }

    // Flush exact last visible position if user leaves Mushaf (e.g. switches to Dashboard) before debounce fires.
    DisposableEffect(listState) {
        onDispose {
            if (!isRestoring) {
                val pageNum = listState.firstVisibleItemIndex + 1
                val offset = listState.firstVisibleItemScrollOffset
                val (sNum, aNum) = resolveVisibleVerseForPage(pageNum, offset)
                latestCommitCallback(pageNum, offset, sNum, aNum)
            }
        }
    }

    val currentVisiblePage by remember {
        derivedStateOf {
            (listState.firstVisibleItemIndex + 1)
                .coerceIn(1, QuranAssetRepository.TOTAL_REFERENCE_PAGES)
        }
    }

    val visiblePageVerses = pagesByNumber[currentVisiblePage].orEmpty()
    val selectedVerse = remember(visiblePageVerses, uiState.selectedMushafVerseKey, dataset) {
        uiState.selectedMushafVerseKey?.let { key ->
            val parts = key.split(":")
            val s = parts.getOrNull(0)?.toIntOrNull()
            val a = parts.getOrNull(1)?.toIntOrNull()
            if (s != null && a != null) {
                dataset.verses.firstOrNull { it.surah == s && it.ayah == a }
            } else null
        } ?: visiblePageVerses.firstOrNull()
    }

    val visibleSurahName = visiblePageVerses.firstOrNull()?.let { v ->
        surahsByNumber[v.surah]?.englishName
    } ?: "Al-Qur'an"
    val visibleJuz = visiblePageVerses.firstOrNull()?.juz ?: 1

    val isDark = MaterialTheme.colorScheme.background.red < 0.25f ||
        (isSystemInDarkTheme() && MaterialTheme.colorScheme.surface.red < 0.25f)
    val parchmentOuter = if (isDark) Color(0xFF101F33) else Color(0xFFF5EAD0)
    val parchmentInner = if (isDark) Color(0xFF0B1626) else Color(0xFFFCF7E8)
    val frameEmerald = if (isDark) Color(0xFF228B68) else Color(0xFF0B6E4F)
    val frameGold = if (isDark) Color(0xFFC59B27) else Color(0xFFB8922E)
    val arabicInk = if (isDark) Color(0xFFF6EFDC) else Color(0xFF121923)
    val highlightBg = if (isDark) Color(0xFF193554) else Color(0xFFE3F2EC)
    val highlightInk = if (isDark) Color(0xFFFFF7D6) else Color(0xFF084C37)
    val mutedInk = if (isDark) Color(0xFF94A3B8) else Color(0xFF645538)
    val guideLineColor = Color(0xFFB8922E).copy(alpha = if (isDark) 0.16f else 0.14f)

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(
                horizontal = if (uiState.isFullPageMushaf) 6.dp else horizontalPadding,
                vertical = 6.dp
            ),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        // Compact Toolbar: Zero Prev/Next Page Buttons, Status + Zoom + Translation + Full-Page
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "$visibleSurahName · Juz $visibleJuz · p.$currentVisiblePage",
                style = MaterialTheme.typography.labelLarge,
                color = frameGold,
                modifier = Modifier.weight(1f)
            )

            Row(
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = { onUpdateArabicFontSize((uiState.arabicFontSizeSp - 2).coerceAtLeast(20)) },
                    modifier = Modifier.heightIn(min = 44.dp)
                ) {
                    Icon(Icons.Rounded.Remove, contentDescription = "Zoom out Arabic text")
                }
                IconButton(
                    onClick = { onUpdateArabicFontSize((uiState.arabicFontSizeSp + 2).coerceAtMost(42)) },
                    modifier = Modifier.heightIn(min = 44.dp)
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = "Zoom in Arabic text")
                }

                if (selectedVerse != null) {
                    OutlinedButton(
                        onClick = { onSetTranslationSheetOpen(true) },
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                        modifier = Modifier.heightIn(min = 44.dp)
                    ) {
                        Icon(Icons.Rounded.Book, contentDescription = null)
                        Text(" ${selectedVerse.surah}:${selectedVerse.ayah}")
                    }
                }

                IconButton(
                    onClick = onToggleFullPage,
                    modifier = Modifier.heightIn(min = 44.dp)
                ) {
                    Icon(
                        imageVector = if (uiState.isFullPageMushaf) {
                            Icons.Rounded.CloseFullscreen
                        } else {
                            Icons.Rounded.OpenInFull
                        },
                        contentDescription = if (uiState.isFullPageMushaf) {
                            "Exit Full Page"
                        } else {
                            "Full Page Reading Mode"
                        },
                        tint = frameGold
                    )
                }
            }
        }

        // Virtualized Continuous Vertical Feed of Complete 13-Line Parchment Mushaf Pages
        BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
            val isCompactHeight = maxHeight < 520.dp
            val computedFontSp = when {
                isCompactHeight -> uiState.arabicFontSizeSp.coerceIn(20, 28)
                uiState.isFullPageMushaf -> uiState.arabicFontSizeSp.coerceIn(22, 34)
                else -> uiState.arabicFontSizeSp.coerceIn(20, 32)
            }
            val lineHeightSp = (computedFontSp * 1.85f).toInt()

            LazyColumn(
                state = listState,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(20.dp)
            ) {
                items(
                    count = QuranAssetRepository.TOTAL_REFERENCE_PAGES,
                    key = { index -> index + 1 }
                ) { index ->
                    val pageNumber = index + 1
                    val pageVerses = pagesByNumber[pageNumber].orEmpty()
                    val sections = remember(pageVerses) {
                        val result = ArrayList<MushafSurahSection>()
                        for (verse in pageVerses) {
                            val last = result.lastOrNull()
                            if (last == null || last.surahNumber != verse.surah) {
                                result.add(
                                    MushafSurahSection(
                                        surahNumber = verse.surah,
                                        startsHere = verse.ayah == 1,
                                        verses = mutableListOf(verse)
                                    )
                                )
                            } else {
                                (last.verses as MutableList).add(verse)
                            }
                        }
                        result
                    }
                    val juzSet = pageVerses.map { it.juz }.distinct()
                    val primarySurah = pageVerses.firstOrNull()?.let { surahsByNumber[it.surah] }
                    val juzLabel = if (juzSet.size > 1) {
                        "Juz ${juzSet.first()}–${juzSet.last()}"
                    } else {
                        "Juz ${juzSet.firstOrNull() ?: 1}"
                    }

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = parchmentOuter,
                        border = BorderStroke(1.dp, frameGold.copy(alpha = 0.65f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Box(
                            modifier = Modifier
                                .padding(8.dp)
                                .border(2.dp, frameEmerald, RoundedCornerShape(4.dp))
                                .background(parchmentInner, RoundedCornerShape(4.dp))
                                .padding(4.dp)
                                .border(1.dp, frameGold)
                        ) {
                            MushafCornerOrnaments(
                                emerald = frameEmerald,
                                gold = frameGold,
                                modifier = Modifier.matchParentSize()
                            )

                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 14.dp, vertical = 10.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = juzLabel,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = frameGold,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = "Visual Prototype · 13-Line Style",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = frameEmerald
                                    )
                                    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                        Text(
                                            text = primarySurah?.nameArabic.orEmpty(),
                                            style = MaterialTheme.typography.titleMedium.copy(
                                                textDirection = TextDirection.Rtl
                                            ),
                                            color = frameGold,
                                            textAlign = TextAlign.Right
                                        )
                                    }
                                }

                                HorizontalDivider(color = frameGold.copy(alpha = 0.4f))

                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .drawBehind {
                                            val rowCount = 13
                                            val step = size.height / rowCount
                                            for (row in 1..rowCount) {
                                                val y = row * step
                                                drawLine(
                                                    color = guideLineColor,
                                                    start = Offset(0f, y),
                                                    end = Offset(size.width, y),
                                                    strokeWidth = 1.dp.toPx()
                                                )
                                            }
                                        }
                                        .padding(vertical = 6.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    sections.forEach { section ->
                                        val surahMeta = surahsByNumber[section.surahNumber]
                                        if (section.startsHere && surahMeta != null) {
                                            Row(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .background(frameGold.copy(alpha = 0.14f))
                                                    .border(1.dp, frameEmerald.copy(alpha = 0.65f))
                                                    .padding(horizontal = 10.dp, vertical = 6.dp),
                                                horizontalArrangement = Arrangement.SpaceBetween,
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Text(
                                                    text = surahMeta.revelationType,
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = mutedInk
                                                )
                                                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                                    Text(
                                                        text = surahMeta.nameArabic,
                                                        style = MaterialTheme.typography.titleLarge.copy(
                                                            textDirection = TextDirection.Rtl
                                                        ),
                                                        color = frameEmerald,
                                                        fontWeight = FontWeight.Bold,
                                                        textAlign = TextAlign.Center
                                                    )
                                                }
                                                Text(
                                                    text = "${surahMeta.numberOfAyahs} Ayahs",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = mutedInk
                                                )
                                            }
                                        }

                                        if (section.startsHere && section.surahNumber != 1 && section.surahNumber != 9) {
                                            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                                Text(
                                                    text = QuranAssetRepository.INDOPAK_BISMILLAH,
                                                    style = indoPakArabicTextStyle(
                                                        fontSizeSp = (computedFontSp - 2).coerceAtLeast(18),
                                                        lineHeightSp = (lineHeightSp - 4).coerceAtLeast(32),
                                                        textAlign = TextAlign.Center,
                                                        color = frameEmerald
                                                    ),
                                                    modifier = Modifier.fillMaxWidth()
                                                )
                                            }
                                        }

                                        val annotated = buildAnnotatedString {
                                            section.verses.forEachIndexed { vIdx, verse ->
                                                val cleanText = QuranAssetRepository.splitLeadingBismillah(
                                                    verse.surah,
                                                    verse.ayah,
                                                    verse.arabic
                                                ).verseTextWithoutHeader
                                                val isSelected = selectedVerse?.surah == verse.surah && selectedVerse.ayah == verse.ayah
                                                withLink(
                                                    LinkAnnotation.Clickable(
                                                        tag = "${verse.surah}:${verse.ayah}",
                                                        styles = TextLinkStyles(
                                                            style = SpanStyle(
                                                                color = if (isSelected) highlightInk else arabicInk,
                                                                background = if (isSelected) highlightBg else Color.Transparent
                                                            )
                                                        ),
                                                        linkInteractionListener = { onSelectVerse(verse) }
                                                    )
                                                ) {
                                                    append(cleanText)
                                                }
                                                if (vIdx < section.verses.lastIndex) {
                                                    append(" ")
                                                }
                                            }
                                        }

                                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                                            Text(
                                                text = annotated,
                                                style = indoPakArabicTextStyle(
                                                    fontSizeSp = computedFontSp,
                                                    lineHeightSp = lineHeightSp,
                                                    textAlign = TextAlign.Center,
                                                    color = arabicInk
                                                ),
                                                modifier = Modifier.fillMaxWidth()
                                            )
                                        }
                                    }
                                }

                                HorizontalDivider(color = frameGold.copy(alpha = 0.4f))

                                Column(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(2.dp)
                                ) {
                                    Text(
                                        text = "Ref. Page $pageNumber / ${QuranAssetRepository.TOTAL_REFERENCE_PAGES}" +
                                            (primarySurah?.let { " · ${it.englishName}" } ?: ""),
                                        style = MaterialTheme.typography.labelMedium,
                                        color = frameGold,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = "Visual prototype (13-line Indo-Pak style) using verified 604-page reference data.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = mutedInk,
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Separate Selected-Verse Translation Sheet (Hidden by Default)
    if (uiState.isMushafTranslationSheetOpen && selectedVerse != null) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val isBookmarked = uiState.bookmarks.any { it.surah == selectedVerse.surah && it.ayah == selectedVerse.ayah }
        val isPlaying = uiState.playingVerseGlobalId == selectedVerse.id
        val editionsForLang = QuranTranslationOption.entries.filter {
            it.languageGroup == uiState.primaryTranslation.languageGroup
        }

        ModalBottomSheet(
            onDismissRequest = { onSetTranslationSheetOpen(false) },
            sheetState = sheetState
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Quran ${selectedVerse.surah}:${selectedVerse.ayah} · ${uiState.primaryTranslation.displayName}",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Row {
                        IconButton(onClick = { onToggleAudio(selectedVerse) }) {
                            Icon(
                                imageVector = if (isPlaying) Icons.Rounded.Stop else Icons.Rounded.PlayArrow,
                                contentDescription = if (isPlaying) "Stop" else "Play"
                            )
                        }
                        IconButton(onClick = { onToggleBookmark(selectedVerse) }) {
                            Icon(
                                imageVector = if (isBookmarked) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                                contentDescription = "Bookmark"
                            )
                        }
                    }
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    visiblePageVerses.forEach { verse ->
                        FilterChip(
                            selected = verse.surah == selectedVerse.surah && verse.ayah == selectedVerse.ayah,
                            onClick = { onSelectVerse(verse) },
                            label = { Text("${verse.surah}:${verse.ayah}") }
                        )
                    }
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    QuranTranslationLanguage.entries.forEach { lang ->
                        FilterChip(
                            selected = uiState.primaryTranslation.languageGroup == lang,
                            onClick = { onSelectTranslationLanguage(lang) },
                            label = { Text(lang.label) }
                        )
                    }
                }

                if (editionsForLang.size > 1) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        editionsForLang.forEach { ed ->
                            FilterChip(
                                selected = uiState.primaryTranslation == ed,
                                onClick = { onSelectTranslation(ed) },
                                label = { Text(ed.displayName) }
                            )
                        }
                    }
                }

                val translationText = when (uiState.primaryTranslation) {
                    QuranTranslationOption.UR_MAUDUDI -> selectedVerse.urMaududi
                    QuranTranslationOption.UR_JALANDHRY -> selectedVerse.urJalandhry
                    QuranTranslationOption.EN_SAHIH -> selectedVerse.enSahih
                    QuranTranslationOption.EN_YUSUF_ALI -> selectedVerse.enYusufAli
                    QuranTranslationOption.AR_MUYASSAR -> selectedVerse.arMuyassar
                }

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

                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}

@Composable
private fun MushafCornerOrnaments(
    emerald: Color,
    gold: Color,
    modifier: Modifier = Modifier
) {
    Canvas(modifier = modifier) {
        val len = 22.dp.toPx()
        val inset = 6.dp.toPx()
        val stroke = Stroke(width = 1.4.dp.toPx())

        fun drawCorner(cornerPath: Path, color: Color) {
            drawPath(path = cornerPath, color = color, style = stroke)
        }

        drawCorner(
            Path().apply {
                moveTo(inset, inset + len)
                lineTo(inset, inset)
                lineTo(inset + len, inset)
            },
            emerald
        )
        drawCorner(
            Path().apply {
                moveTo(size.width - inset - len, inset)
                lineTo(size.width - inset, inset)
                lineTo(size.width - inset, inset + len)
            },
            emerald
        )
        drawCorner(
            Path().apply {
                moveTo(size.width - inset - len, size.height - inset)
                lineTo(size.width - inset, size.height - inset)
                lineTo(size.width - inset, size.height - inset - len)
            },
            gold
        )
        drawCorner(
            Path().apply {
                moveTo(inset, size.height - inset - len)
                lineTo(inset, size.height - inset)
                lineTo(inset + len, size.height - inset)
            },
            gold
        )
    }
}
