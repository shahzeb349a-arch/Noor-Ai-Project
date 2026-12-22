package com.noorai.app.core.model

enum class SupportedLanguage(
    val code: String,
    val nativeLabel: String,
    val isRtl: Boolean
) {
    ENGLISH("en", "English", false),
    URDU("ur", "اردو", true),
    ARABIC("ar", "العربية", true)
}

enum class TextScalePreference(val multiplier: Float, val labelKey: String) {
    STANDARD(1.0f, "Standard"),
    LARGE(1.18f, "Large"),
    ELDERLY_ACCESSIBLE(1.35f, "Extra Large")
}

/**
 * Enforces strict separation between revelation, authentic narration,
 * scholarly explanation, and AI-assisted guidance.
 */
enum class ContentSourceType {
    QURAN_PRIMARY,
    HADITH_VERIFIED,
    SCHOLARLY_NOTE,
    AI_EDUCATIONAL_GUIDANCE
}

enum class ModuleAvailability {
    FOUNDATION_READY,
    SCHEDULED_NEXT
}

data class QuranVerse(
    val surahNumber: Int,
    val ayahNumber: Int,
    val arabicUthmani: String,
    val transliteration: String,
    val translationEn: String,
    val translationUr: String,
    val sourceCitation: String,
    val sourceType: ContentSourceType = ContentSourceType.QURAN_PRIMARY
)

enum class PrayerCalculationMethodId {
    AUTO,
    UAE,
    UMM_AL_QURA,
    GULF,
    KARACHI,
    MWL,
    ISNA,
    EGYPT,
    TURKEY,
    SINGAPORE
}

enum class AsrJuristicSchool {
    STANDARD,
    HANAFI
}

enum class LocationSourceMode {
    GPS,
    MANUAL
}

enum class LocationPermissionState {
    UNKNOWN,
    NEEDS_PERMISSION,
    GRANTED,
    DENIED,
    UNAVAILABLE
}

data class PrayerCalculationMethodSpec(
    val id: PrayerCalculationMethodId,
    val nameEn: String,
    val nameUr: String,
    val nameAr: String,
    val fajrAngle: Double,
    val ishaAngle: Double?,
    val ishaIntervalMinutes: Int?,
    val sunriseAdjustmentMin: Int = 0,
    val dhuhrAdjustmentMin: Int = 0,
    val asrAdjustmentMin: Int = 0,
    val maghribAdjustmentMin: Int = 0
)

data class CityCoordinate(
    val id: String,
    val nameEn: String,
    val nameUr: String,
    val nameAr: String,
    val latitude: Double,
    val longitude: Double,
    val timeZoneOffsetHours: Double,
    val countryCode: String = "INTL",
    val countryEn: String = "",
    val countryUr: String = "",
    val countryAr: String = "",
    val regionEn: String = "",
    val timeZoneId: String = "UTC"
)

data class ResolvedLocation(
    val mode: LocationSourceMode,
    val manualCityId: String? = null,
    val cityName: String,
    val cityNameUr: String = cityName,
    val cityNameAr: String = cityName,
    val regionName: String = "",
    val countryCode: String = "INTL",
    val countryName: String = "",
    val countryNameUr: String = countryName,
    val countryNameAr: String = countryName,
    val latitude: Double,
    val longitude: Double,
    val timeZoneId: String = "UTC",
    val resolvedAtEpochMs: Long = System.currentTimeMillis(),
    val isApproximateMatch: Boolean = false
)

data class CountryOption(
    val countryCode: String,
    val nameEn: String,
    val nameUr: String,
    val nameAr: String
)

data class PrayerTimesSnapshot(
    val city: CityCoordinate,
    val fajr: String,
    val sunrise: String,
    val dhuhr: String,
    val asr: String,
    val maghrib: String,
    val isha: String,
    val qiblaBearingDegrees: Double,
    val calculationMethodLabel: String,
    val calculationMethodId: PrayerCalculationMethodId = PrayerCalculationMethodId.MWL,
    val isAutoMethod: Boolean = false,
    val asrSchool: AsrJuristicSchool = AsrJuristicSchool.STANDARD,
    val locationLabel: String = city.nameEn,
    val timeZoneId: String = city.timeZoneId,
    val utcOffsetHours: Double = city.timeZoneOffsetHours,
    val isDstActive: Boolean = false,
    val localDateIso: String = "",
    val localTimeFormatted: String = ""
)

data class ModuleDescriptor(
    val sequenceOrder: Int,
    val id: String,
    val titleEn: String,
    val titleUr: String,
    val titleAr: String,
    val summaryEn: String,
    val offlineCapable: Boolean,
    val availability: ModuleAvailability
)

data class TasbeehPreset(
    val id: String,
    val arabic: String,
    val transliteration: String,
    val meaningEn: String,
    val meaningUr: String,
    val defaultTarget: Int
)
