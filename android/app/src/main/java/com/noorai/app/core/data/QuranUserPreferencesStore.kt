package com.noorai.app.core.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.noorai.app.core.model.QuranBookmark
import com.noorai.app.core.model.QuranReadingProgress
import com.noorai.app.core.model.QuranTranslationOption
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.quranPreferencesDataStore by preferencesDataStore(name = "noor_quran_prefs")

data class QuranSavedState(
    val progress: QuranReadingProgress = QuranReadingProgress(),
    val bookmarks: List<QuranBookmark> = emptyList(),
    val arabicFontSizeSp: Int = 30,
    val translationFontSizeSp: Int = 16,
    val translationVisible: Boolean = true,
    val showTransliteration: Boolean = false,
    val primaryTranslation: QuranTranslationOption = QuranTranslationOption.UR_MAUDUDI
)

class QuranUserPreferencesStore(private val context: Context) {

    val savedState: Flow<QuranSavedState> = context.quranPreferencesDataStore.data.map { prefs ->
        val bookmarksJson = prefs[KEY_BOOKMARKS] ?: "[]"
        val rawProgress = QuranReadingProgress(
            lastSurah = prefs[KEY_LAST_SURAH] ?: 1,
            lastAyah = prefs[KEY_LAST_AYAH] ?: 1,
            lastJuz = prefs[KEY_LAST_JUZ] ?: 1,
            lastPage = prefs[KEY_LAST_PAGE] ?: 1,
            scrollOffsetPx = prefs[KEY_SCROLL_OFFSET_PX] ?: 0,
            lastReaderMode = prefs[KEY_LAST_READER_MODE] ?: "MUSHAF_13_PROTOTYPE",
            hasSavedProgress = prefs[KEY_HAS_SAVED_PROGRESS] ?: false
        )
        QuranSavedState(
            progress = sanitizeReadingProgress(rawProgress),
            bookmarks = decodeBookmarks(bookmarksJson),
            arabicFontSizeSp = prefs[KEY_ARABIC_FONT_SP] ?: 30,
            translationFontSizeSp = prefs[KEY_TRANSLATION_FONT_SP] ?: 16,
            translationVisible = prefs[KEY_TRANSLATION_VISIBLE] ?: true,
            showTransliteration = prefs[KEY_SHOW_TRANSLIT] ?: false,
            primaryTranslation = QuranTranslationOption.entries.firstOrNull {
                it.id == prefs[KEY_TRANSLATION_ID]
            } ?: QuranTranslationOption.UR_MAUDUDI
        )
    }

    suspend fun saveReadingProgress(progress: QuranReadingProgress) {
        val clean = sanitizeReadingProgress(progress.copy(hasSavedProgress = true))
        context.quranPreferencesDataStore.edit { prefs ->
            prefs[KEY_LAST_SURAH] = clean.lastSurah
            prefs[KEY_LAST_AYAH] = clean.lastAyah
            prefs[KEY_LAST_JUZ] = clean.lastJuz
            prefs[KEY_LAST_PAGE] = clean.lastPage
            prefs[KEY_SCROLL_OFFSET_PX] = clean.scrollOffsetPx
            prefs[KEY_LAST_READER_MODE] = clean.lastReaderMode
            prefs[KEY_HAS_SAVED_PROGRESS] = true
        }
    }

    suspend fun saveBookmarks(bookmarks: List<QuranBookmark>) {
        context.quranPreferencesDataStore.edit { prefs ->
            prefs[KEY_BOOKMARKS] = encodeBookmarks(bookmarks)
        }
    }

    suspend fun saveDisplaySettings(
        arabicFontSizeSp: Int,
        translationFontSizeSp: Int,
        translationVisible: Boolean,
        showTransliteration: Boolean,
        primaryTranslation: QuranTranslationOption
    ) {
        context.quranPreferencesDataStore.edit { prefs ->
            prefs[KEY_ARABIC_FONT_SP] = arabicFontSizeSp
            prefs[KEY_TRANSLATION_FONT_SP] = translationFontSizeSp
            prefs[KEY_TRANSLATION_VISIBLE] = translationVisible
            prefs[KEY_SHOW_TRANSLIT] = showTransliteration
            prefs[KEY_TRANSLATION_ID] = primaryTranslation.id
        }
    }

    companion object {
        private val KEY_LAST_SURAH = intPreferencesKey("last_surah")
        private val KEY_LAST_AYAH = intPreferencesKey("last_ayah")
        private val KEY_LAST_JUZ = intPreferencesKey("last_juz")
        private val KEY_LAST_PAGE = intPreferencesKey("last_page")
        private val KEY_SCROLL_OFFSET_PX = intPreferencesKey("scroll_offset_px")
        private val KEY_LAST_READER_MODE = stringPreferencesKey("last_reader_mode")
        private val KEY_HAS_SAVED_PROGRESS = booleanPreferencesKey("has_saved_progress")
        private val KEY_BOOKMARKS = stringPreferencesKey("bookmarks_json")
        private val KEY_ARABIC_FONT_SP = intPreferencesKey("arabic_font_sp")
        private val KEY_TRANSLATION_FONT_SP = intPreferencesKey("translation_font_sp")
        private val KEY_TRANSLATION_VISIBLE = booleanPreferencesKey("translation_visible")
        private val KEY_SHOW_TRANSLIT = booleanPreferencesKey("show_transliteration")
        private val KEY_TRANSLATION_ID = stringPreferencesKey("primary_translation_id")

        fun sanitizeReadingProgress(raw: QuranReadingProgress): QuranReadingProgress {
            if (!raw.hasSavedProgress) {
                return QuranReadingProgress()
            }
            val surahValid = raw.lastSurah in 1..114
            val pageValid = raw.lastPage in 1..QuranAssetRepository.TOTAL_REFERENCE_PAGES
            if (!surahValid && !pageValid) {
                return QuranReadingProgress()
            }
            val safeMode = if (
                raw.lastReaderMode == "VERSE_READER" ||
                raw.lastReaderMode == "VERSE_BY_VERSE" ||
                raw.lastReaderMode == "MUSHAF_13_PROTOTYPE"
            ) {
                raw.lastReaderMode
            } else {
                "MUSHAF_13_PROTOTYPE"
            }
            return QuranReadingProgress(
                lastSurah = raw.lastSurah.coerceIn(1, 114),
                lastAyah = raw.lastAyah.coerceAtLeast(1),
                lastJuz = raw.lastJuz.coerceIn(1, 30),
                lastPage = raw.lastPage.coerceIn(1, QuranAssetRepository.TOTAL_REFERENCE_PAGES),
                scrollOffsetPx = raw.scrollOffsetPx.coerceAtLeast(0),
                lastReaderMode = safeMode,
                hasSavedProgress = true
            )
        }

        fun encodeBookmarks(bookmarks: List<QuranBookmark>): String {
            val arr = JSONArray()
            for (b in bookmarks) {
                arr.put(
                    JSONObject().apply {
                        put("surah", b.surah)
                        put("ayah", b.ayah)
                        put("surahNameEn", b.surahNameEn)
                        put("surahNameAr", b.surahNameAr)
                        put("savedAtEpochMs", b.savedAtEpochMs)
                    }
                )
            }
            return arr.toString()
        }

        fun decodeBookmarks(rawJson: String): List<QuranBookmark> {
            return runCatching {
                val arr = JSONArray(rawJson)
                List(arr.length()) { index ->
                    val obj = arr.getJSONObject(index)
                    QuranBookmark(
                        surah = obj.getInt("surah"),
                        ayah = obj.getInt("ayah"),
                        surahNameEn = obj.getString("surahNameEn"),
                        surahNameAr = obj.getString("surahNameAr"),
                        savedAtEpochMs = obj.getLong("savedAtEpochMs")
                    )
                }
            }.getOrDefault(emptyList())
        }
    }
}
