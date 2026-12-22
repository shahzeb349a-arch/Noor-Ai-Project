package com.noorai.app.core.data

import com.noorai.app.core.model.AsrJuristicSchool
import com.noorai.app.core.model.CityCoordinate
import com.noorai.app.core.model.PrayerCalculationMethodId
import com.noorai.app.core.model.PrayerTimesSnapshot
import com.noorai.app.core.model.ResolvedLocation
import com.noorai.app.core.model.SupportedLanguage
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import kotlin.math.acos
import kotlin.math.asin
import kotlin.math.atan
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.tan

object OfflineAstronomyCalculator {
    private const val KAABA_LAT = 21.422487
    private const val KAABA_LON = 39.826206

    fun calculateQiblaBearing(latitude: Double, longitude: Double): Double {
        val phi1 = Math.toRadians(latitude)
        val phi2 = Math.toRadians(KAABA_LAT)
        val deltaLambda = Math.toRadians(KAABA_LON - longitude)

        val y = sin(deltaLambda) * cos(phi2)
        val x = cos(phi1) * sin(phi2) - sin(phi1) * cos(phi2) * cos(deltaLambda)
        val bearing = Math.toDegrees(atan2(y, x))
        return (bearing + 360.0) % 360.0
    }

    /**
     * Backward-compatible 2-argument method defaulting to Muslim World League (18° / 17°).
     */
    fun computePrayerTimes(city: CityCoordinate, date: LocalDate): PrayerTimesSnapshot {
        return computePrayerTimes(
            city = city,
            localDate = date,
            utcOffsetHours = city.timeZoneOffsetHours,
            isDstActive = false,
            localTimeFormatted = "12:00",
            methodChoice = PrayerCalculationMethodId.MWL,
            asrSchool = AsrJuristicSchool.STANDARD,
            language = SupportedLanguage.ENGLISH
        )
    }

    /**
     * DST-aware & IANA timezone-aware prayer calculation for any worldwide ResolvedLocation.
     */
    fun computePrayerTimes(
        location: ResolvedLocation,
        instant: Instant = Instant.now(),
        methodChoice: PrayerCalculationMethodId = PrayerCalculationMethodId.AUTO,
        asrSchool: AsrJuristicSchool = AsrJuristicSchool.STANDARD,
        language: SupportedLanguage = SupportedLanguage.ENGLISH
    ): PrayerTimesSnapshot {
        val zoneId = runCatching { ZoneId.of(location.timeZoneId) }.getOrElse { ZoneId.of("UTC") }
        val zonedDateTime: ZonedDateTime = instant.atZone(zoneId)
        val isDst = runCatching { zoneId.rules.isDaylightSavings(instant) }.getOrDefault(false)
        val utcOffsetHours = zonedDateTime.offset.totalSeconds / 3600.0
        val localTimeFormatted = zonedDateTime.format(DateTimeFormatter.ofPattern("HH:mm"))
        val city = WorldwideLocationResolver.toCityCoordinate(location)

        return computePrayerTimes(
            city = city,
            localDate = zonedDateTime.toLocalDate(),
            utcOffsetHours = utcOffsetHours,
            isDstActive = isDst,
            localTimeFormatted = localTimeFormatted,
            methodChoice = methodChoice,
            asrSchool = asrSchool,
            language = language
        )
    }

    fun computePrayerTimes(
        city: CityCoordinate,
        localDate: LocalDate,
        utcOffsetHours: Double = city.timeZoneOffsetHours,
        isDstActive: Boolean = false,
        localTimeFormatted: String = "12:00",
        methodChoice: PrayerCalculationMethodId = PrayerCalculationMethodId.AUTO,
        asrSchool: AsrJuristicSchool = AsrJuristicSchool.STANDARD,
        language: SupportedLanguage = SupportedLanguage.ENGLISH
    ): PrayerTimesSnapshot {
        val (spec, isAuto) = WorldwideLocationResolver.resolveEffectiveMethod(
            methodChoice,
            city.countryCode
        )

        val jd = julianDay(localDate.year, localDate.monthValue, localDate.dayOfMonth) -
            city.longitude / (15.0 * 24.0)
        val d = jd - 2451545.0

        val g = fixAngle(357.529 + 0.98560028 * d)
        val q = fixAngle(280.459 + 0.98564736 * d)
        val l = fixAngle(q + 1.915 * sin(Math.toRadians(g)) + 0.020 * sin(Math.toRadians(2 * g)))
        val e = 23.439 - 0.00000036 * d

        val ra = Math.toDegrees(
            atan2(
                cos(Math.toRadians(e)) * sin(Math.toRadians(l)),
                cos(Math.toRadians(l))
            )
        ) / 15.0
        val eqTime = q / 15.0 - fixHour(ra)
        val decl = Math.toDegrees(asin(sin(Math.toRadians(e)) * sin(Math.toRadians(l))))

        val dhuhrRaw = 12.0 + utcOffsetHours - city.longitude / 15.0 - eqTime
        val sunriseOffset = sunAngleTimeOffsetOrClamp(0.833, city.latitude, decl, 11.5)
        val nightDuration = max(1.0, 24.0 - 2.0 * sunriseOffset)

        val fajrOffset = twilightOffsetWithHighLatFallback(
            spec.fajrAngle,
            city.latitude,
            decl,
            sunriseOffset,
            nightDuration
        )

        val sunriseRaw = dhuhrRaw - sunriseOffset + spec.sunriseAdjustmentMin / 60.0
        val dhuhrAdj = dhuhrRaw + spec.dhuhrAdjustmentMin / 60.0
        val shadowFactor = if (asrSchool == AsrJuristicSchool.HANAFI) 2.0 else 1.0
        val asrOffset = asrTimeOffset(shadowFactor, city.latitude, decl)
        val asrRaw = dhuhrRaw + asrOffset + spec.asrAdjustmentMin / 60.0
        val maghribRaw = dhuhrRaw + sunriseOffset + spec.maghribAdjustmentMin / 60.0

        val fajrRaw = dhuhrRaw - fajrOffset
        val ishaRaw = if (spec.ishaIntervalMinutes != null) {
            maghribRaw + spec.ishaIntervalMinutes / 60.0
        } else {
            val ishaOffset = twilightOffsetWithHighLatFallback(
                spec.ishaAngle ?: 17.0,
                city.latitude,
                decl,
                sunriseOffset,
                nightDuration
            )
            dhuhrRaw + ishaOffset
        }

        val locationLabel = when {
            city.regionEn.isNotBlank() && city.regionEn != city.nameEn && city.countryEn.isNotBlank() ->
                "${city.nameEn}, ${city.regionEn}, ${city.countryEn}"
            city.countryEn.isNotBlank() ->
                "${city.nameEn}, ${city.countryEn}"
            else -> city.nameEn
        }

        return PrayerTimesSnapshot(
            city = city,
            fajr = formatHours(fajrRaw),
            sunrise = formatHours(sunriseRaw),
            dhuhr = formatHours(dhuhrAdj),
            asr = formatHours(asrRaw),
            maghrib = formatHours(maghribRaw),
            isha = formatHours(ishaRaw),
            qiblaBearingDegrees = (calculateQiblaBearing(city.latitude, city.longitude) * 10.0).roundToInt() / 10.0,
            calculationMethodLabel = WorldwideLocationResolver.methodLabel(spec, language),
            calculationMethodId = spec.id,
            isAutoMethod = isAuto,
            asrSchool = asrSchool,
            locationLabel = locationLabel,
            timeZoneId = city.timeZoneId,
            utcOffsetHours = utcOffsetHours,
            isDstActive = isDstActive,
            localDateIso = localDate.toString(),
            localTimeFormatted = localTimeFormatted
        )
    }

    private fun rawSunAngleCos(angleDeg: Double, latitude: Double, decl: Double): Double {
        val latRad = Math.toRadians(latitude)
        val declRad = Math.toRadians(decl)
        val numerator = -sin(Math.toRadians(angleDeg)) - sin(latRad) * sin(declRad)
        val denominator = cos(latRad) * cos(declRad)
        return numerator / denominator
    }

    private fun sunAngleTimeOffsetOrClamp(
        angleDeg: Double,
        latitude: Double,
        decl: Double,
        fallbackHours: Double
    ): Double {
        val cosVal = rawSunAngleCos(angleDeg, latitude, decl)
        if (cosVal.isNaN() || cosVal < -1.0 || cosVal > 1.0) {
            return fallbackHours
        }
        return Math.toDegrees(acos(cosVal)) / 15.0
    }

    private fun twilightOffsetWithHighLatFallback(
        angleDeg: Double,
        latitude: Double,
        decl: Double,
        sunriseOffset: Double,
        nightDurationHours: Double
    ): Double {
        val cosVal = rawSunAngleCos(angleDeg, latitude, decl)
        if (!cosVal.isNaN() && cosVal in -1.0..1.0) {
            return Math.toDegrees(acos(cosVal)) / 15.0
        }
        return sunriseOffset + (angleDeg / 60.0) * nightDurationHours
    }

    private fun asrTimeOffset(shadowFactor: Double, latitude: Double, decl: Double): Double {
        val angle = -Math.toDegrees(atan(1.0 / (shadowFactor + tan(Math.toRadians(kotlin.math.abs(latitude - decl))))))
        return sunAngleTimeOffsetOrClamp(angle, latitude, decl, 3.0)
    }

    private fun julianDay(year: Int, month: Int, day: Int): Double {
        var y = year
        var m = month
        if (m <= 2) {
            y -= 1
            m += 12
        }
        val a = floor(y / 100.0)
        val b = 2 - a + floor(a / 4.0)
        return floor(365.25 * (y + 4716)) + floor(30.6001 * (m + 1)) + day + b - 1524.5
    }

    private fun fixAngle(angle: Double): Double {
        val a = angle % 360.0
        return if (a < 0) a + 360.0 else a
    }

    private fun fixHour(hour: Double): Double {
        val h = hour % 24.0
        return if (h < 0) h + 24.0 else h
    }

    private fun formatHours(rawHours: Double): String {
        val normalized = fixHour(rawHours)
        val totalMinutes = (normalized * 60.0).roundToInt() % (24 * 60)
        val h = totalMinutes / 60
        val m = totalMinutes % 60
        return "%02d:%02d".format(h, m)
    }
}
