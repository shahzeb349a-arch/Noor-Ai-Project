package com.noorai.app.core.data

import android.content.Context
import com.noorai.app.core.model.QuranDataset
import com.noorai.app.core.model.QuranJuzMeta
import com.noorai.app.core.model.QuranSurahMeta
import com.noorai.app.core.model.QuranTranslationOption
import com.noorai.app.core.model.QuranVerseFull
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.InputStream

data class SplitBismillahResult(
    val hasSeparateBismillahHeader: Boolean,
    val verseTextWithoutHeader: String
)

class QuranAssetRepository(
    private val streamOpener: () -> InputStream
) {
    constructor(context: Context) : this(
        streamOpener = { context.applicationContext.assets.open(ASSET_PATH) }
    )

    @Volatile
    private var cachedDataset: QuranDataset? = null

    suspend fun loadCompleteQuran(): Result<QuranDataset> = withContext(Dispatchers.IO) {
        cachedDataset?.let { return@withContext Result.success(it) }

        runCatching {
            val rawJson = streamOpener().bufferedReader(Charsets.UTF_8).use { it.readText() }
            val parsed = parseDatasetJson(rawJson)
            cachedDataset = parsed
            parsed
        }
    }

    fun getVersesForSurah(dataset: QuranDataset, surahNumber: Int): List<QuranVerseFull> {
        return dataset.verses.filter { it.surah == surahNumber }
    }

    fun getVersesForJuz(dataset: QuranDataset, juzNumber: Int): List<QuranVerseFull> {
        return dataset.verses.filter { it.juz == juzNumber }
    }

    fun getVersesForPage(dataset: QuranDataset, pageNumber: Int): List<QuranVerseFull> {
        val clamped = pageNumber.coerceIn(1, TOTAL_REFERENCE_PAGES)
        return dataset.verses.filter { it.page == clamped }
    }

    fun searchSurahs(dataset: QuranDataset, query: String): List<QuranSurahMeta> {
        val trimmed = query.trim()
        if (trimmed.isEmpty()) return dataset.surahs
        val lower = trimmed.lowercase()
        val normLatin = normalizeLatin(trimmed)
        val normArabic = normalizeArabic(trimmed)
        val numeric = trimmed.toIntOrNull()
        return dataset.surahs.filter { surah ->
            (numeric != null && surah.number == numeric) ||
                surah.englishName.lowercase().contains(lower) ||
                normalizeLatin(surah.englishName).contains(normLatin) ||
                surah.englishNameTranslation.lowercase().contains(lower) ||
                surah.nameArabic.contains(trimmed) ||
                normalizeArabic(surah.nameArabic).contains(normArabic)
        }
    }

    private fun normalizeLatin(input: String): String {
        return input.lowercase()
            .replace("aa", "a")
            .replace("ee", "i")
            .replace("oo", "u")
            .replace(Regex("[-'\\s]+"), "")
    }

    private fun normalizeArabic(input: String): String {
        return input
            .replace(Regex("[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u08D4-\\u08FF]"), "")
            .replace(Regex("[أإآٱ]"), "ا")
            .replace("ى", "ي")
            .replace("ة", "ه")
    }

    fun searchVerses(
        dataset: QuranDataset,
        query: String,
        translationOption: QuranTranslationOption,
        limit: Int = 80
    ): List<QuranVerseFull> {
        val trimmed = query.trim()
        if (trimmed.length < 2) return emptyList()

        val colonParts = trimmed.split(":")
        if (colonParts.size == 2) {
            val s = colonParts[0].trim().toIntOrNull()
            val a = colonParts[1].trim().toIntOrNull()
            if (s != null && a != null) {
                return dataset.verses.filter { it.surah == s && it.ayah == a }
            }
        }

        val lower = trimmed.lowercase()
        val normArabic = normalizeArabic(trimmed)
        val matches = ArrayList<QuranVerseFull>(limit)
        for (verse in dataset.verses) {
            val translationText = when (translationOption) {
                QuranTranslationOption.EN_SAHIH -> verse.enSahih
                QuranTranslationOption.EN_YUSUF_ALI -> verse.enYusufAli
                QuranTranslationOption.UR_MAUDUDI -> verse.urMaududi
                QuranTranslationOption.UR_JALANDHRY -> verse.urJalandhry
                QuranTranslationOption.AR_MUYASSAR -> verse.arMuyassar
            }
            if (
                verse.arabic.contains(trimmed) ||
                normalizeArabic(verse.arabic).contains(normArabic) ||
                verse.transliteration.lowercase().contains(lower) ||
                translationText.lowercase().contains(lower) ||
                verse.enSahih.lowercase().contains(lower) ||
                verse.urMaududi.contains(trimmed) ||
                verse.urJalandhry.contains(trimmed) ||
                verse.arMuyassar.contains(trimmed)
            ) {
                matches.add(verse)
                if (matches.size >= limit) break
            }
        }
        return matches
    }

    companion object {
        const val ASSET_PATH = "quran/quran_complete.json"
        const val TOTAL_REFERENCE_PAGES = 604
        const val INDOPAK_BISMILLAH = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ"
        private const val BISMILLAH_PREFIX_1 = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ "
        private const val BISMILLAH_PREFIX_2 = "بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ "

        fun splitLeadingBismillah(surah: Int, ayah: Int, arabicText: String): SplitBismillahResult {
            if (surah == 1 || surah == 9 || ayah != 1) {
                return SplitBismillahResult(false, arabicText)
            }
            return when {
                arabicText.startsWith(BISMILLAH_PREFIX_1) ->
                    SplitBismillahResult(true, arabicText.removePrefix(BISMILLAH_PREFIX_1))
                arabicText.startsWith(BISMILLAH_PREFIX_2) ->
                    SplitBismillahResult(true, arabicText.removePrefix(BISMILLAH_PREFIX_2))
                else ->
                    SplitBismillahResult(true, arabicText)
            }
        }

        fun parseDatasetJson(rawJson: String): QuranDataset {
            val root = JSONObject(rawJson)
            val meta = root.getJSONObject("metadata")
            val arabicEdition = meta.getJSONObject("arabicEdition")

            val surahArray = root.getJSONArray("surahs")
            val surahs = ArrayList<QuranSurahMeta>(surahArray.length())
            for (i in 0 until surahArray.length()) {
                val obj = surahArray.getJSONObject(i)
                surahs.add(
                    QuranSurahMeta(
                        number = obj.getInt("number"),
                        nameArabic = obj.getString("nameArabic"),
                        englishName = obj.getString("englishName"),
                        englishNameTranslation = obj.getString("englishNameTranslation"),
                        revelationType = obj.getString("revelationType"),
                        numberOfAyahs = obj.getInt("numberOfAyahs"),
                        juzStart = obj.getInt("juzStart"),
                        juzEnd = obj.getInt("juzEnd"),
                        pageStart = obj.getInt("pageStart")
                    )
                )
            }

            val juzArray = root.getJSONArray("juzList")
            val juzList = ArrayList<QuranJuzMeta>(juzArray.length())
            for (i in 0 until juzArray.length()) {
                val obj = juzArray.getJSONObject(i)
                juzList.add(
                    QuranJuzMeta(
                        juz = obj.getInt("juz"),
                        startSurah = obj.getInt("startSurah"),
                        startAyah = obj.getInt("startAyah"),
                        startSurahNameEn = obj.getString("startSurahNameEn"),
                        startSurahNameAr = obj.getString("startSurahNameAr"),
                        endSurah = obj.getInt("endSurah"),
                        endAyah = obj.getInt("endAyah"),
                        verseCount = obj.getInt("verseCount")
                    )
                )
            }

            val verseArray = root.getJSONArray("verses")
            val verses = ArrayList<QuranVerseFull>(verseArray.length())
            for (i in 0 until verseArray.length()) {
                val obj = verseArray.getJSONObject(i)
                verses.add(
                    QuranVerseFull(
                        id = obj.getInt("id"),
                        surah = obj.getInt("surah"),
                        ayah = obj.getInt("ayah"),
                        juz = obj.getInt("juz"),
                        page = obj.getInt("page"),
                        ruku = obj.getInt("ruku"),
                        sajda = obj.getBoolean("sajda"),
                        arabic = obj.getString("ar"),
                        transliteration = obj.getString("tr"),
                        enSahih = obj.getString("en_sahih"),
                        enYusufAli = obj.getString("en_yusufali"),
                        urMaududi = obj.getString("ur_maududi"),
                        urJalandhry = obj.getString("ur_jalandhry"),
                        arMuyassar = obj.optString("ar_muyassar", "")
                    )
                )
            }

            return QuranDataset(
                sourceProvider = meta.getString("sourceProvider"),
                arabicEditionName = arabicEdition.getString("name"),
                arabicFontName = arabicEdition.optString("fontName", "DigitalKhatt IndoPak Regular"),
                arabicLicense = arabicEdition.getString("license"),
                surahs = surahs,
                juzList = juzList,
                verses = verses
            )
        }
    }
}
