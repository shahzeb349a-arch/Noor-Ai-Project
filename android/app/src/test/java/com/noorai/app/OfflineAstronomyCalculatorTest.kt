package com.noorai.app

import com.noorai.app.core.data.OfflineAstronomyCalculator
import com.noorai.app.core.data.OfflineContentRepository
import com.noorai.app.core.data.WorldwideLocationResolver
import com.noorai.app.core.model.AsrJuristicSchool
import com.noorai.app.core.model.PrayerCalculationMethodId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant
import java.time.LocalDate

class OfflineAstronomyCalculatorTest {

    @Test
    fun qiblaBearingFromLondonPointsSoutheastTowardMakkah() {
        val bearing = OfflineAstronomyCalculator.calculateQiblaBearing(51.5072, -0.1276)
        assertTrue("Expected London Qibla bearing near 119 deg, was $bearing", bearing in 117.0..121.0)
    }

    @Test
    fun qiblaBearingFromKarachiPointsWestTowardMakkah() {
        val bearing = OfflineAstronomyCalculator.calculateQiblaBearing(24.8607, 67.0011)
        assertTrue("Expected Karachi Qibla bearing near 267 deg, was $bearing", bearing in 264.0..270.0)
    }

    @Test
    fun prayerTimesStayChronologicallyOrderedOffline() {
        val karachi = OfflineContentRepository.worldCities.first { it.id == "karachi" }
        val snapshot = OfflineAstronomyCalculator.computePrayerTimes(karachi, LocalDate.of(2026, 6, 15))

        assertTrue(snapshot.fajr < snapshot.sunrise)
        assertTrue(snapshot.sunrise < snapshot.dhuhr)
        assertTrue(snapshot.dhuhr < snapshot.asr)
        assertTrue(snapshot.asr < snapshot.maghrib)
        assertTrue(snapshot.maghrib < snapshot.isha)
        assertEquals("Muslim World League (18° / 17°)", snapshot.calculationMethodLabel)
    }

    @Test
    fun dubaiAndAbuDhabiResolveToUaeMethodWithDistinctSolarTimes() {
        val dubaiGps = WorldwideLocationResolver.resolveCoordinatesOffline(25.2048, 55.2708)
        val abuDhabiGps = WorldwideLocationResolver.resolveCoordinatesOffline(24.4539, 54.3773)
        val instant = Instant.parse("2026-04-10T08:00:00Z")

        val dubaiSnap = OfflineAstronomyCalculator.computePrayerTimes(dubaiGps, instant)
        val abuDhabiSnap = OfflineAstronomyCalculator.computePrayerTimes(abuDhabiGps, instant)

        assertEquals("Dubai", dubaiGps.cityName)
        assertEquals("Abu Dhabi", abuDhabiGps.cityName)
        assertEquals("AE", dubaiGps.countryCode)
        assertEquals(PrayerCalculationMethodId.UAE, dubaiSnap.calculationMethodId)
        assertEquals("Asia/Dubai", dubaiSnap.timeZoneId)
        assertNotEquals(dubaiSnap.dhuhr, abuDhabiSnap.dhuhr)
    }

    @Test
    fun londonHandlesDaylightSavingTimeAndHighLatitudeSummerChronology() {
        val london = WorldwideLocationResolver.resolveCoordinatesOffline(51.5072, -0.1276)
        val winter = OfflineAstronomyCalculator.computePrayerTimes(
            london,
            Instant.parse("2026-01-15T12:00:00Z")
        )
        val summer = OfflineAstronomyCalculator.computePrayerTimes(
            london,
            Instant.parse("2026-06-21T12:00:00Z")
        )

        assertEquals(PrayerCalculationMethodId.MWL, winter.calculationMethodId)
        assertFalse(winter.isDstActive)
        assertEquals(0.0, winter.utcOffsetHours, 0.01)

        assertTrue(summer.isDstActive)
        assertEquals(1.0, summer.utcOffsetHours, 0.01)
        assertTrue(summer.fajr < summer.sunrise)
        assertTrue(summer.sunrise < summer.dhuhr)
        assertTrue(summer.dhuhr < summer.asr)
        assertTrue(summer.asr < summer.maghrib)
        assertTrue(summer.maghrib < summer.isha)
    }

    @Test
    fun hanafiAsrIsLaterThanStandardAsr() {
        val karachi = WorldwideLocationResolver.fromManualCity(
            OfflineContentRepository.worldCities.first { it.id == "karachi" }
        )
        val instant = Instant.parse("2026-03-20T12:00:00Z")
        val stdSnap = OfflineAstronomyCalculator.computePrayerTimes(
            karachi,
            instant,
            PrayerCalculationMethodId.AUTO,
            AsrJuristicSchool.STANDARD
        )
        val hanafiSnap = OfflineAstronomyCalculator.computePrayerTimes(
            karachi,
            instant,
            PrayerCalculationMethodId.AUTO,
            AsrJuristicSchool.HANAFI
        )
        assertEquals(PrayerCalculationMethodId.KARACHI, stdSnap.calculationMethodId)
        assertTrue(hanafiSnap.asr > stdSnap.asr)
    }
}
