package com.noorai.app.core.data

import com.noorai.app.core.model.CityCoordinate
import com.noorai.app.core.model.CountryOption
import com.noorai.app.core.model.LocationSourceMode
import com.noorai.app.core.model.PrayerCalculationMethodId
import com.noorai.app.core.model.PrayerCalculationMethodSpec
import com.noorai.app.core.model.ResolvedLocation
import com.noorai.app.core.model.SupportedLanguage
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

object WorldwideLocationResolver {

    val calculationMethods: Map<PrayerCalculationMethodId, PrayerCalculationMethodSpec> = mapOf(
        PrayerCalculationMethodId.UAE to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.UAE,
            nameEn = "UAE / Dubai (IACAD · 18.2° / 18.2°)",
            nameUr = "متحدہ عرب امارات / دبئی (IACAD · 18.2° / 18.2°)",
            nameAr = "الإمارات / دبي (الشؤون الإسلامية · 18.2° / 18.2°)",
            fajrAngle = 18.2,
            ishaAngle = 18.2,
            ishaIntervalMinutes = null,
            sunriseAdjustmentMin = -3,
            dhuhrAdjustmentMin = 3,
            asrAdjustmentMin = 3,
            maghribAdjustmentMin = 3
        ),
        PrayerCalculationMethodId.UMM_AL_QURA to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.UMM_AL_QURA,
            nameEn = "Umm al-Qura, Makkah (18.5° / 90 min)",
            nameUr = "ام القریٰ، مکہ مکرمہ (18.5° / 90 منٹ)",
            nameAr = "أم القرى، مكة المكرمة (18.5° / 90 دقيقة)",
            fajrAngle = 18.5,
            ishaAngle = null,
            ishaIntervalMinutes = 90
        ),
        PrayerCalculationMethodId.GULF to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.GULF,
            nameEn = "Gulf Region (19.5° / 90 min)",
            nameUr = "خلیجی خطہ (19.5° / 90 منٹ)",
            nameAr = "دول الخليج (19.5° / 90 دقيقة)",
            fajrAngle = 19.5,
            ishaAngle = null,
            ishaIntervalMinutes = 90
        ),
        PrayerCalculationMethodId.KARACHI to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.KARACHI,
            nameEn = "University of Islamic Sciences, Karachi (18° / 18°)",
            nameUr = "جامعۃ العلوم الاسلامیہ کراچی (18° / 18°)",
            nameAr = "جامعة العلوم الإسلامية بكراتشي (18° / 18°)",
            fajrAngle = 18.0,
            ishaAngle = 18.0,
            ishaIntervalMinutes = null
        ),
        PrayerCalculationMethodId.MWL to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.MWL,
            nameEn = "Muslim World League (18° / 17°)",
            nameUr = "رابطہ عالمِ اسلامی (18° / 17°)",
            nameAr = "رابطة العالم الإسلامي (18° / 17°)",
            fajrAngle = 18.0,
            ishaAngle = 17.0,
            ishaIntervalMinutes = null
        ),
        PrayerCalculationMethodId.ISNA to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.ISNA,
            nameEn = "ISNA · North America (15° / 15°)",
            nameUr = "اسنا · شمالی امریکہ (15° / 15°)",
            nameAr = "الجمعية الإسلامية لأمريكا الشمالية (15° / 15°)",
            fajrAngle = 15.0,
            ishaAngle = 15.0,
            ishaIntervalMinutes = null
        ),
        PrayerCalculationMethodId.EGYPT to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.EGYPT,
            nameEn = "Egyptian General Authority (19.5° / 17.5°)",
            nameUr = "مصری جنرل اتھارٹی (19.5° / 17.5°)",
            nameAr = "الهيئة المصرية العامة للمساحة (19.5° / 17.5°)",
            fajrAngle = 19.5,
            ishaAngle = 17.5,
            ishaIntervalMinutes = null
        ),
        PrayerCalculationMethodId.TURKEY to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.TURKEY,
            nameEn = "Diyanet İşleri, Türkiye (18° / 17°)",
            nameUr = "دیانت، ترکیہ (18° / 17°)",
            nameAr = "رئاسة الشؤون الدينية، تركيا (18° / 17°)",
            fajrAngle = 18.0,
            ishaAngle = 17.0,
            ishaIntervalMinutes = null
        ),
        PrayerCalculationMethodId.SINGAPORE to PrayerCalculationMethodSpec(
            id = PrayerCalculationMethodId.SINGAPORE,
            nameEn = "MUIS / JAKIM · Southeast Asia (20° / 18°)",
            nameUr = "میوس / جاکم · جنوب مشرقی ایشیا (20° / 18°)",
            nameAr = "سنغافورة وماليزيا وإندونيسيا (20° / 18°)",
            fajrAngle = 20.0,
            ishaAngle = 18.0,
            ishaIntervalMinutes = null
        )
    )

    val orderedSelectableMethods: List<PrayerCalculationMethodId> = listOf(
        PrayerCalculationMethodId.UAE,
        PrayerCalculationMethodId.UMM_AL_QURA,
        PrayerCalculationMethodId.GULF,
        PrayerCalculationMethodId.MWL,
        PrayerCalculationMethodId.KARACHI,
        PrayerCalculationMethodId.ISNA,
        PrayerCalculationMethodId.EGYPT,
        PrayerCalculationMethodId.TURKEY,
        PrayerCalculationMethodId.SINGAPORE
    )

    private val countryMethodMap: Map<String, PrayerCalculationMethodId> = mapOf(
        "AE" to PrayerCalculationMethodId.UAE,
        "SA" to PrayerCalculationMethodId.UMM_AL_QURA,
        "YE" to PrayerCalculationMethodId.UMM_AL_QURA,
        "KW" to PrayerCalculationMethodId.GULF,
        "QA" to PrayerCalculationMethodId.GULF,
        "BH" to PrayerCalculationMethodId.GULF,
        "OM" to PrayerCalculationMethodId.GULF,
        "PK" to PrayerCalculationMethodId.KARACHI,
        "IN" to PrayerCalculationMethodId.KARACHI,
        "BD" to PrayerCalculationMethodId.KARACHI,
        "AF" to PrayerCalculationMethodId.KARACHI,
        "US" to PrayerCalculationMethodId.ISNA,
        "CA" to PrayerCalculationMethodId.ISNA,
        "EG" to PrayerCalculationMethodId.EGYPT,
        "LY" to PrayerCalculationMethodId.EGYPT,
        "SD" to PrayerCalculationMethodId.EGYPT,
        "JO" to PrayerCalculationMethodId.EGYPT,
        "PS" to PrayerCalculationMethodId.EGYPT,
        "SY" to PrayerCalculationMethodId.EGYPT,
        "LB" to PrayerCalculationMethodId.EGYPT,
        "IQ" to PrayerCalculationMethodId.EGYPT,
        "DZ" to PrayerCalculationMethodId.EGYPT,
        "MA" to PrayerCalculationMethodId.EGYPT,
        "TN" to PrayerCalculationMethodId.EGYPT,
        "NG" to PrayerCalculationMethodId.EGYPT,
        "TR" to PrayerCalculationMethodId.TURKEY,
        "SG" to PrayerCalculationMethodId.SINGAPORE,
        "MY" to PrayerCalculationMethodId.SINGAPORE,
        "ID" to PrayerCalculationMethodId.SINGAPORE,
        "BN" to PrayerCalculationMethodId.SINGAPORE
    )

    private val singleTimeZoneByCountry: Map<String, String> = mapOf(
        "AE" to "Asia/Dubai",
        "SA" to "Asia/Riyadh",
        "QA" to "Asia/Qatar",
        "KW" to "Asia/Kuwait",
        "BH" to "Asia/Bahrain",
        "OM" to "Asia/Muscat",
        "PK" to "Asia/Karachi",
        "IN" to "Asia/Kolkata",
        "BD" to "Asia/Dhaka",
        "GB" to "Europe/London",
        "FR" to "Europe/Paris",
        "DE" to "Europe/Berlin",
        "NL" to "Europe/Amsterdam",
        "ES" to "Europe/Madrid",
        "IT" to "Europe/Rome",
        "NO" to "Europe/Oslo",
        "EG" to "Africa/Cairo",
        "TR" to "Europe/Istanbul",
        "JO" to "Asia/Amman",
        "MA" to "Africa/Casablanca",
        "NG" to "Africa/Lagos",
        "ZA" to "Africa/Johannesburg",
        "MY" to "Asia/Kuala_Lumpur",
        "SG" to "Asia/Singapore",
        "JP" to "Asia/Tokyo",
        "NZ" to "Pacific/Auckland"
    )

    fun getCountries(): List<CountryOption> {
        val seen = LinkedHashMap<String, CountryOption>()
        for (city in OfflineContentRepository.worldCities) {
            if (!seen.containsKey(city.countryCode)) {
                seen[city.countryCode] = CountryOption(
                    countryCode = city.countryCode,
                    nameEn = city.countryEn,
                    nameUr = city.countryUr,
                    nameAr = city.countryAr
                )
            }
        }
        return seen.values.toList()
    }

    fun getCitiesByCountry(countryCode: String): List<CityCoordinate> =
        OfflineContentRepository.worldCities.filter { it.countryCode == countryCode }

    fun recommendedMethodForCountry(countryCode: String): PrayerCalculationMethodId =
        countryMethodMap[countryCode.uppercase()] ?: PrayerCalculationMethodId.MWL

    fun resolveEffectiveMethod(
        selectedMethod: PrayerCalculationMethodId,
        countryCode: String
    ): Pair<PrayerCalculationMethodSpec, Boolean> {
        val isAuto = selectedMethod == PrayerCalculationMethodId.AUTO
        val resolvedId = if (isAuto) recommendedMethodForCountry(countryCode) else selectedMethod
        val spec = calculationMethods[resolvedId] ?: calculationMethods.getValue(PrayerCalculationMethodId.MWL)
        return spec to isAuto
    }

    fun methodLabel(spec: PrayerCalculationMethodSpec, language: SupportedLanguage): String =
        when (language) {
            SupportedLanguage.URDU -> spec.nameUr
            SupportedLanguage.ARABIC -> spec.nameAr
            SupportedLanguage.ENGLISH -> spec.nameEn
        }

    fun haversineDistanceKm(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val earthRadiusKm = 6371.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2) * sin(dLat / 2) +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2) * sin(dLon / 2)
        return 2.0 * earthRadiusKm * atan2(sqrt(a), sqrt(1.0 - a))
    }

    fun findNearestCity(latitude: Double, longitude: Double): Pair<CityCoordinate, Double> {
        var best = OfflineContentRepository.worldCities.first()
        var bestDistance = Double.POSITIVE_INFINITY
        for (city in OfflineContentRepository.worldCities) {
            val d = haversineDistanceKm(latitude, longitude, city.latitude, city.longitude)
            if (d < bestDistance) {
                bestDistance = d
                best = city
            }
        }
        return best to bestDistance
    }

    fun resolveTimeZoneId(
        latitude: Double,
        longitude: Double,
        countryCode: String?,
        fallbackDeviceZoneId: String? = null
    ): String {
        val code = countryCode?.uppercase().orEmpty()
        singleTimeZoneByCountry[code]?.let { return it }

        val (nearest, distanceKm) = findNearestCity(latitude, longitude)
        if (code.isNotEmpty() && nearest.countryCode == code) {
            return nearest.timeZoneId
        }
        if (distanceKm <= 600.0) {
            return nearest.timeZoneId
        }
        if (!fallbackDeviceZoneId.isNullOrBlank()) {
            return fallbackDeviceZoneId
        }
        val offsetHours = (longitude / 15.0).roundToInt()
        return when {
            offsetHours == 0 -> "UTC"
            offsetHours > 0 -> "Etc/GMT-$offsetHours"
            else -> "Etc/GMT+${kotlin.math.abs(offsetHours)}"
        }
    }

    fun fromManualCity(city: CityCoordinate): ResolvedLocation = ResolvedLocation(
        mode = LocationSourceMode.MANUAL,
        manualCityId = city.id,
        cityName = city.nameEn,
        cityNameUr = city.nameUr,
        cityNameAr = city.nameAr,
        regionName = city.regionEn,
        countryCode = city.countryCode,
        countryName = city.countryEn,
        countryNameUr = city.countryUr,
        countryNameAr = city.countryAr,
        latitude = city.latitude,
        longitude = city.longitude,
        timeZoneId = city.timeZoneId,
        resolvedAtEpochMs = System.currentTimeMillis(),
        isApproximateMatch = false
    )

    fun resolveCoordinatesOffline(
        latitude: Double,
        longitude: Double,
        deviceTimeZoneId: String? = null
    ): ResolvedLocation {
        val (nearest, distanceKm) = findNearestCity(latitude, longitude)
        if (distanceKm <= 45.0) {
            return ResolvedLocation(
                mode = LocationSourceMode.GPS,
                cityName = nearest.nameEn,
                cityNameUr = nearest.nameUr,
                cityNameAr = nearest.nameAr,
                regionName = nearest.regionEn,
                countryCode = nearest.countryCode,
                countryName = nearest.countryEn,
                countryNameUr = nearest.countryUr,
                countryNameAr = nearest.countryAr,
                latitude = latitude,
                longitude = longitude,
                timeZoneId = nearest.timeZoneId,
                resolvedAtEpochMs = System.currentTimeMillis(),
                isApproximateMatch = false
            )
        }
        if (distanceKm <= 350.0) {
            return ResolvedLocation(
                mode = LocationSourceMode.GPS,
                cityName = "Near ${nearest.nameEn}",
                regionName = nearest.regionEn,
                countryCode = nearest.countryCode,
                countryName = nearest.countryEn,
                countryNameUr = nearest.countryUr,
                countryNameAr = nearest.countryAr,
                latitude = latitude,
                longitude = longitude,
                timeZoneId = nearest.timeZoneId,
                resolvedAtEpochMs = System.currentTimeMillis(),
                isApproximateMatch = true
            )
        }
        val tz = resolveTimeZoneId(latitude, longitude, null, deviceTimeZoneId)
        return ResolvedLocation(
            mode = LocationSourceMode.GPS,
            cityName = "${"%.2f".format(latitude)}°, ${"%.2f".format(longitude)}°",
            regionName = "International Zone",
            countryCode = "INTL",
            countryName = "Global Coordinates",
            latitude = latitude,
            longitude = longitude,
            timeZoneId = tz,
            resolvedAtEpochMs = System.currentTimeMillis(),
            isApproximateMatch = true
        )
    }

    fun toCityCoordinate(loc: ResolvedLocation): CityCoordinate = CityCoordinate(
        id = loc.manualCityId ?: "gps_${loc.countryCode.lowercase()}",
        nameEn = loc.cityName,
        nameUr = loc.cityNameUr,
        nameAr = loc.cityNameAr,
        latitude = loc.latitude,
        longitude = loc.longitude,
        timeZoneOffsetHours = (loc.longitude / 15.0 * 2.0).roundToInt() / 2.0,
        countryCode = loc.countryCode,
        countryEn = loc.countryName,
        countryUr = loc.countryNameUr,
        countryAr = loc.countryNameAr,
        regionEn = loc.regionName,
        timeZoneId = loc.timeZoneId
    )
}
