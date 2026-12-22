package com.noorai.app.core.model

data class QuranSurahMeta(
    val number: Int,
    val nameArabic: String,
    val englishName: String,
    val englishNameTranslation: String,
    val revelationType: String,
    val numberOfAyahs: Int,
    val juzStart: Int,
    val juzEnd: Int,
    val pageStart: Int
)

data class QuranJuzMeta(
    val juz: Int,
    val startSurah: Int,
    val startAyah: Int,
    val startSurahNameEn: String,
    val startSurahNameAr: String,
    val endSurah: Int,
    val endAyah: Int,
    val verseCount: Int
)

data class QuranVerseFull(
    val id: Int,
    val surah: Int,
    val ayah: Int,
    val juz: Int,
    val page: Int,
    val ruku: Int,
    val sajda: Boolean,
    val arabic: String,
    val transliteration: String,
    val enSahih: String,
    val enYusufAli: String,
    val urMaududi: String,
    val urJalandhry: String,
    val arMuyassar: String,
    val sourceType: ContentSourceType = ContentSourceType.QURAN_PRIMARY
)

enum class QuranTranslationLanguage(val label: String, val isRtl: Boolean) {
    URDU("اردو · Urdu", true),
    ENGLISH("English", false),
    ARABIC_EXPLANATION("التفسير الميسر · Arabic", true)
}

enum class QuranTranslationOption(
    val id: String,
    val languageGroup: QuranTranslationLanguage,
    val displayName: String,
    val author: String,
    val languageCode: String,
    val isRtl: Boolean,
    val sourceAttribution: String
) {
    UR_MAUDUDI(
        id = "ur_maududi",
        languageGroup = QuranTranslationLanguage.URDU,
        displayName = "تفہیم القرآن (ابوالاعلی مودودی)",
        author = "Syed Abul A'la Maududi",
        languageCode = "ur",
        isRtl = true,
        sourceAttribution = "Tanzil.net / AlQuran Cloud (ur.maududi)"
    ),
    UR_JALANDHRY(
        id = "ur_jalandhry",
        languageGroup = QuranTranslationLanguage.URDU,
        displayName = "فتح محمد جالندھری",
        author = "Fateh Muhammad Jalandhry",
        languageCode = "ur",
        isRtl = true,
        sourceAttribution = "Tanzil.net / AlQuran Cloud (ur.jalandhry)"
    ),
    EN_SAHIH(
        id = "en_sahih",
        languageGroup = QuranTranslationLanguage.ENGLISH,
        displayName = "Saheeh International",
        author = "Umm Muhammad (Saheeh International)",
        languageCode = "en",
        isRtl = false,
        sourceAttribution = "Tanzil.net / AlQuran Cloud (en.sahih)"
    ),
    EN_YUSUF_ALI(
        id = "en_yusufali",
        languageGroup = QuranTranslationLanguage.ENGLISH,
        displayName = "Abdullah Yusuf Ali",
        author = "Abdullah Yusuf Ali",
        languageCode = "en",
        isRtl = false,
        sourceAttribution = "Tanzil.net / AlQuran Cloud (en.yusufali)"
    ),
    AR_MUYASSAR(
        id = "ar_muyassar",
        languageGroup = QuranTranslationLanguage.ARABIC_EXPLANATION,
        displayName = "التفسير الميسر",
        author = "King Fahd Glorious Quran Printing Complex",
        languageCode = "ar",
        isRtl = true,
        sourceAttribution = "AlQuran Cloud (ar.muyassar)"
    )
}

enum class QuranReciterOption(
    val id: String,
    val displayName: String,
    val sourceAttribution: String,
    val baseUrl: String
) {
    ALAFASY(
        id = "ar.alafasy",
        displayName = "Mishary Rashid Alafasy (Online)",
        sourceAttribution = "Islamic Network CDN · 128 kbps MP3 (Requires Internet)",
        baseUrl = "https://cdn.islamic.network/quran/audio/128/ar.alafasy"
    ),
    HUSARY(
        id = "ar.husary",
        displayName = "Mahmoud Khalil Al-Husary (Online)",
        sourceAttribution = "Islamic Network CDN · 128 kbps MP3 (Requires Internet)",
        baseUrl = "https://cdn.islamic.network/quran/audio/128/ar.husary"
    )
}

data class QuranBookmark(
    val surah: Int,
    val ayah: Int,
    val surahNameEn: String,
    val surahNameAr: String,
    val savedAtEpochMs: Long
)

data class QuranReadingProgress(
    val lastSurah: Int = 1,
    val lastAyah: Int = 1,
    val lastJuz: Int = 1,
    val lastPage: Int = 1,
    val scrollOffsetPx: Int = 0,
    val lastReaderMode: String = "MUSHAF_13_PROTOTYPE",
    val hasSavedProgress: Boolean = false
)

data class QuranDataset(
    val sourceProvider: String,
    val arabicEditionName: String,
    val arabicFontName: String,
    val arabicLicense: String,
    val surahs: List<QuranSurahMeta>,
    val juzList: List<QuranJuzMeta>,
    val verses: List<QuranVerseFull>
)
