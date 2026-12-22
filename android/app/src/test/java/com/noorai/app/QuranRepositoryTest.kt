package com.noorai.app

import com.noorai.app.core.data.QuranAssetRepository
import com.noorai.app.core.data.QuranUserPreferencesStore
import com.noorai.app.core.model.QuranBookmark
import com.noorai.app.core.model.QuranReadingProgress
import com.noorai.app.core.model.QuranTranslationLanguage
import com.noorai.app.core.model.QuranTranslationOption
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class QuranRepositoryTest {

    private fun openBundledAsset(): QuranAssetRepository {
        val assetFile = listOf(
            File("src/main/assets/quran/quran_complete.json"),
            File("app/src/main/assets/quran/quran_complete.json")
        ).firstOrNull { it.exists() }
            ?: error("Bundled quran_complete.json asset not found")
        return QuranAssetRepository { assetFile.inputStream() }
    }

    @Test
    fun bundledDatasetContainsAll114Surahs30JuzAnd6236VersesWithIndoPakAndMuyassar() = runBlocking {
        val repo = openBundledAsset()
        val dataset = repo.loadCompleteQuran().getOrThrow()

        assertEquals(114, dataset.surahs.size)
        assertEquals(30, dataset.juzList.size)
        assertEquals(6236, dataset.verses.size)
        assertTrue(dataset.arabicFontName.contains("DigitalKhatt IndoPak"))
    }

    @Test
    fun bundledIndoPakFontFileExistsInAndroidResFont() {
        val fontFile = listOf(
            File("src/main/res/font/digitalkhatt_indopak.otf"),
            File("app/src/main/res/font/digitalkhatt_indopak.otf")
        ).firstOrNull { it.exists() }
        assertTrue("digitalkhatt_indopak.otf must be bundled in res/font", fontFile != null && fontFile.length() > 100_000)
    }

    @Test
    fun everySurahHasSequentialVerseNumberingAndVerifiedTranslations() = runBlocking {
        val repo = openBundledAsset()
        val dataset = repo.loadCompleteQuran().getOrThrow()

        for (surah in dataset.surahs) {
            val verses = repo.getVersesForSurah(dataset, surah.number)
            assertEquals("Surah ${surah.number} count mismatch", surah.numberOfAyahs, verses.size)
            verses.forEachIndexed { idx, verse ->
                assertEquals(idx + 1, verse.ayah)
                assertTrue(verse.arabic.isNotBlank())
                assertTrue(verse.enSahih.isNotBlank())
                assertTrue(verse.urMaududi.isNotBlank())
                assertTrue(verse.arMuyassar.isNotBlank())
            }
        }
    }

    @Test
    fun translationLanguageGroupsSupportUrduEnglishAndArabicExplanationWithRtlMetadata() {
        assertEquals(3, QuranTranslationLanguage.entries.size)
        assertTrue(QuranTranslationOption.UR_MAUDUDI.isRtl)
        assertTrue(QuranTranslationOption.UR_JALANDHRY.isRtl)
        assertTrue(QuranTranslationOption.AR_MUYASSAR.isRtl)
        assertFalse(QuranTranslationOption.EN_SAHIH.isRtl)
        assertFalse(QuranTranslationOption.EN_YUSUF_ALI.isRtl)
    }

    @Test
    fun surahAndVerseSearchFindsAyatAlKursiAndUrduTerms() = runBlocking {
        val repo = openBundledAsset()
        val dataset = repo.loadCompleteQuran().getOrThrow()

        val surahMatches = repo.searchSurahs(dataset, "Rahman")
        assertTrue(surahMatches.any { it.number == 55 })

        val refMatches = repo.searchVerses(dataset, "2:255", QuranTranslationOption.EN_SAHIH)
        assertEquals(1, refMatches.size)
        assertTrue(refMatches.first().enSahih.contains("Ever-Living"))

        val urduMatches = repo.searchVerses(dataset, "سیدھے راستے", QuranTranslationOption.UR_MAUDUDI)
        assertTrue(urduMatches.isNotEmpty())
    }

    @Test
    fun bismillahHeaderLogicHandlesSurahs1To114Correctly() {
        val fatihah = QuranAssetRepository.splitLeadingBismillah(1, 1, "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ۝")
        assertFalse(fatihah.hasSeparateBismillahHeader)

        val baqarah = QuranAssetRepository.splitLeadingBismillah(2, 1, "ال࢜مّ࢜ ۝١ۚ")
        assertTrue(baqarah.hasSeparateBismillahHeader)
        assertEquals("ال࢜مّ࢜ ۝١ۚ", baqarah.verseTextWithoutHeader)

        val tawbah = QuranAssetRepository.splitLeadingBismillah(9, 1, "بَرَا࢜ءَةٌ مِّنَ اللّٰهِ")
        assertFalse(tawbah.hasSeparateBismillahHeader)
    }

    @Test
    fun bookmarksEncodeAndDecodeRoundTripPreservesFields() {
        val original = listOf(
            QuranBookmark(2, 255, "Al-Baqara", "سُورَةُ ٱلْبَقَرَةِ", 1700000000000L),
            QuranBookmark(18, 10, "Al-Kahf", "سُورَةُ ٱلْكَهْفِ", 1700000005000L)
        )
        val encoded = QuranUserPreferencesStore.encodeBookmarks(original)
        val decoded = QuranUserPreferencesStore.decodeBookmarks(encoded)
        assertEquals(original, decoded)
    }

    @Test
    fun referencePageTwoStartsSurahAlBaqarahAndAll604PagesCoverAllVerses() = runBlocking {
        val repo = openBundledAsset()
        val dataset = repo.loadCompleteQuran().getOrThrow()

        val pageTwo = repo.getVersesForPage(dataset, 2)
        assertTrue(pageTwo.isNotEmpty())
        assertEquals(2, pageTwo.first().surah)
        assertEquals(1, pageTwo.first().ayah)
        assertTrue(pageTwo.first().arabic.contains("ال࢜مّ࢜"))
        assertTrue(pageTwo[1].arabic.contains("ذٰلِكَ الْكِتٰبُ"))

        var totalVerses = 0
        for (page in 1..QuranAssetRepository.TOTAL_REFERENCE_PAGES) {
            val verses = repo.getVersesForPage(dataset, page)
            assertTrue("Page $page should not be empty", verses.isNotEmpty())
            totalVerses += verses.size
        }
        assertEquals(6236, totalVerses)
    }

    @Test
    fun readingProgressDefaultsToPageOneAndSanitizesSavedAndCorruptedInputs() {
        val defaultProgress = QuranReadingProgress()
        assertEquals(1, defaultProgress.lastPage)
        assertEquals(1, defaultProgress.lastSurah)
        assertEquals(1, defaultProgress.lastAyah)
        assertEquals(0, defaultProgress.scrollOffsetPx)
        assertFalse(defaultProgress.hasSavedProgress)

        val saved = QuranUserPreferencesStore.sanitizeReadingProgress(
            QuranReadingProgress(
                lastSurah = 2,
                lastAyah = 265,
                lastJuz = 3,
                lastPage = 45,
                scrollOffsetPx = 220,
                lastReaderMode = "MUSHAF_13_PROTOTYPE",
                hasSavedProgress = true
            )
        )
        assertEquals(45, saved.lastPage)
        assertEquals(220, saved.scrollOffsetPx)
        assertEquals(2, saved.lastSurah)
        assertEquals(265, saved.lastAyah)
        assertTrue(saved.hasSavedProgress)

        val corrupted = QuranUserPreferencesStore.sanitizeReadingProgress(
            QuranReadingProgress(
                lastSurah = 0,
                lastAyah = -5,
                lastJuz = 99,
                lastPage = 999,
                scrollOffsetPx = -40,
                lastReaderMode = "UNKNOWN",
                hasSavedProgress = true
            )
        )
        assertEquals(1, corrupted.lastPage)
        assertEquals(1, corrupted.lastSurah)
        assertEquals(1, corrupted.lastAyah)
        assertEquals(0, corrupted.scrollOffsetPx)
        assertFalse(corrupted.hasSavedProgress)
    }
}
