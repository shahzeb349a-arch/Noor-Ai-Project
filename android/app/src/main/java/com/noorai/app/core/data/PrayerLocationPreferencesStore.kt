package com.noorai.app.core.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.doublePreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.noorai.app.core.model.AsrJuristicSchool
import com.noorai.app.core.model.LocationSourceMode
import com.noorai.app.core.model.PrayerCalculationMethodId
import com.noorai.app.core.model.ResolvedLocation
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.time.ZoneId

private val Context.prayerLocationDataStore by preferencesDataStore(name = "noor_prayer_location_prefs")

data class SavedPrayerLocationPrefs(
    val hasExplicitPreference: Boolean = false,
    val mode: LocationSourceMode = LocationSourceMode.MANUAL,
    val manualCityId: String = "makkah",
    val resolvedLocation: ResolvedLocation = pickNeutralInitialLocation(),
    val methodSelection: PrayerCalculationMethodId = PrayerCalculationMethodId.AUTO,
    val asrSchool: AsrJuristicSchool = AsrJuristicSchool.STANDARD
)

private fun pickNeutralInitialLocation(): ResolvedLocation {
    val deviceTz = runCatching { ZoneId.systemDefault().id }.getOrNull()
    val tzMatch = deviceTz?.let { tz ->
        OfflineContentRepository.worldCities.firstOrNull { it.timeZoneId == tz }
    }
    val initialCity = tzMatch
        ?: OfflineContentRepository.worldCities.firstOrNull { it.id == "makkah" }
        ?: OfflineContentRepository.worldCities.first()
    return WorldwideLocationResolver.fromManualCity(initialCity)
}

class PrayerLocationPreferencesStore(private val context: Context) {

    val savedPrefs: Flow<SavedPrayerLocationPrefs> = context.prayerLocationDataStore.data.map { prefs ->
        val hasExplicit = prefs[KEY_HAS_EXPLICIT] ?: false
        val mode = LocationSourceMode.entries.firstOrNull {
            it.name == prefs[KEY_MODE]
        } ?: LocationSourceMode.MANUAL
        val manualCityId = prefs[KEY_MANUAL_CITY_ID]?.takeIf { id ->
            OfflineContentRepository.worldCities.any { it.id == id }
        } ?: "makkah"
        val method = PrayerCalculationMethodId.entries.firstOrNull {
            it.name == prefs[KEY_METHOD_ID]
        } ?: PrayerCalculationMethodId.AUTO
        val asrSchool = AsrJuristicSchool.entries.firstOrNull {
            it.name == prefs[KEY_ASR_SCHOOL]
        } ?: AsrJuristicSchool.STANDARD

        val lat = prefs[KEY_LATITUDE]
        val lon = prefs[KEY_LONGITUDE]
        val cityName = prefs[KEY_CITY_NAME]
        val countryCode = prefs[KEY_COUNTRY_CODE]
        val tzId = prefs[KEY_TIMEZONE_ID]

        val resolved = if (lat != null && lon != null && !cityName.isNullOrBlank()) {
            ResolvedLocation(
                mode = mode,
                manualCityId = if (mode == LocationSourceMode.MANUAL) manualCityId else null,
                cityName = cityName,
                cityNameUr = prefs[KEY_CITY_UR] ?: cityName,
                cityNameAr = prefs[KEY_CITY_AR] ?: cityName,
                regionName = prefs[KEY_REGION_NAME].orEmpty(),
                countryCode = countryCode ?: "INTL",
                countryName = prefs[KEY_COUNTRY_NAME].orEmpty(),
                countryNameUr = prefs[KEY_COUNTRY_UR].orEmpty(),
                countryNameAr = prefs[KEY_COUNTRY_AR].orEmpty(),
                latitude = lat,
                longitude = lon,
                timeZoneId = tzId ?: "UTC",
                resolvedAtEpochMs = prefs[KEY_RESOLVED_AT] ?: System.currentTimeMillis(),
                isApproximateMatch = prefs[KEY_IS_APPROX] ?: false
            )
        } else {
            pickNeutralInitialLocation()
        }

        SavedPrayerLocationPrefs(
            hasExplicitPreference = hasExplicit,
            mode = mode,
            manualCityId = manualCityId,
            resolvedLocation = resolved,
            methodSelection = method,
            asrSchool = asrSchool
        )
    }

    suspend fun saveResolvedLocation(location: ResolvedLocation) {
        context.prayerLocationDataStore.edit { prefs ->
            prefs[KEY_HAS_EXPLICIT] = true
            prefs[KEY_MODE] = location.mode.name
            if (!location.manualCityId.isNullOrBlank()) {
                prefs[KEY_MANUAL_CITY_ID] = location.manualCityId
            }
            prefs[KEY_CITY_NAME] = location.cityName
            prefs[KEY_CITY_UR] = location.cityNameUr
            prefs[KEY_CITY_AR] = location.cityNameAr
            prefs[KEY_REGION_NAME] = location.regionName
            prefs[KEY_COUNTRY_CODE] = location.countryCode
            prefs[KEY_COUNTRY_NAME] = location.countryName
            prefs[KEY_COUNTRY_UR] = location.countryNameUr
            prefs[KEY_COUNTRY_AR] = location.countryNameAr
            prefs[KEY_LATITUDE] = location.latitude
            prefs[KEY_LONGITUDE] = location.longitude
            prefs[KEY_TIMEZONE_ID] = location.timeZoneId
            prefs[KEY_RESOLVED_AT] = location.resolvedAtEpochMs
            prefs[KEY_IS_APPROX] = location.isApproximateMatch
        }
    }

    suspend fun saveMethodAndAsr(
        methodId: PrayerCalculationMethodId,
        asrSchool: AsrJuristicSchool
    ) {
        context.prayerLocationDataStore.edit { prefs ->
            prefs[KEY_METHOD_ID] = methodId.name
            prefs[KEY_ASR_SCHOOL] = asrSchool.name
        }
    }

    companion object {
        private val KEY_HAS_EXPLICIT = booleanPreferencesKey("has_explicit")
        private val KEY_MODE = stringPreferencesKey("mode")
        private val KEY_MANUAL_CITY_ID = stringPreferencesKey("manual_city_id")
        private val KEY_CITY_NAME = stringPreferencesKey("city_name")
        private val KEY_CITY_UR = stringPreferencesKey("city_ur")
        private val KEY_CITY_AR = stringPreferencesKey("city_ar")
        private val KEY_REGION_NAME = stringPreferencesKey("region_name")
        private val KEY_COUNTRY_CODE = stringPreferencesKey("country_code")
        private val KEY_COUNTRY_NAME = stringPreferencesKey("country_name")
        private val KEY_COUNTRY_UR = stringPreferencesKey("country_ur")
        private val KEY_COUNTRY_AR = stringPreferencesKey("country_ar")
        private val KEY_LATITUDE = doublePreferencesKey("latitude")
        private val KEY_LONGITUDE = doublePreferencesKey("longitude")
        private val KEY_TIMEZONE_ID = stringPreferencesKey("timezone_id")
        private val KEY_RESOLVED_AT = longPreferencesKey("resolved_at")
        private val KEY_IS_APPROX = booleanPreferencesKey("is_approx")
        private val KEY_METHOD_ID = stringPreferencesKey("method_id")
        private val KEY_ASR_SCHOOL = stringPreferencesKey("asr_school")
    }
}
