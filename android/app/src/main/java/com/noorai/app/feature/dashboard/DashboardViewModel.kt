package com.noorai.app.feature.dashboard

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.noorai.app.core.data.AndroidLocationTracker
import com.noorai.app.core.data.OfflineAstronomyCalculator
import com.noorai.app.core.data.OfflineContentRepository
import com.noorai.app.core.data.PrayerLocationPreferencesStore
import com.noorai.app.core.data.WorldwideLocationResolver
import com.noorai.app.core.model.AsrJuristicSchool
import com.noorai.app.core.model.CityCoordinate
import com.noorai.app.core.model.LocationPermissionState
import com.noorai.app.core.model.LocationSourceMode
import com.noorai.app.core.model.ModuleDescriptor
import com.noorai.app.core.model.PrayerCalculationMethodId
import com.noorai.app.core.model.PrayerTimesSnapshot
import com.noorai.app.core.model.QuranVerse
import com.noorai.app.core.model.ResolvedLocation
import com.noorai.app.core.model.SupportedLanguage
import com.noorai.app.core.model.TasbeehPreset
import com.noorai.app.core.model.TextScalePreference
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.Instant

sealed interface DashboardLoadState {
    data object Loading : DashboardLoadState
    data class Ready(val snapshot: PrayerTimesSnapshot) : DashboardLoadState
    data class Error(val message: String) : DashboardLoadState
}

data class DashboardUiState(
    val language: SupportedLanguage = SupportedLanguage.ENGLISH,
    val darkTheme: Boolean = false,
    val textScale: TextScalePreference = TextScalePreference.STANDARD,
    val activeLocation: ResolvedLocation = WorldwideLocationResolver.fromManualCity(
        OfflineContentRepository.worldCities.first { it.id == "makkah" }
    ),
    val manualCityId: String = "makkah",
    val selectedMethod: PrayerCalculationMethodId = PrayerCalculationMethodId.AUTO,
    val asrSchool: AsrJuristicSchool = AsrJuristicSchool.STANDARD,
    val permissionState: LocationPermissionState = LocationPermissionState.UNKNOWN,
    val isDetectingLocation: Boolean = false,
    val locationNotice: String? = null,
    val prayerState: DashboardLoadState = DashboardLoadState.Loading,
    val verses: List<QuranVerse> = OfflineContentRepository.surahAlFatihah,
    val selectedAyahIndex: Int = 0,
    val tasbeehPresets: List<TasbeehPreset> = OfflineContentRepository.tasbeehPresets,
    val selectedTasbeehIndex: Int = 0,
    val tasbeehCount: Int = 0,
    val modules: List<ModuleDescriptor> = OfflineContentRepository.moduleRoadmap,
    val isOfflineModeActive: Boolean = true
) {
    val selectedCity: CityCoordinate
        get() = WorldwideLocationResolver.toCityCoordinate(activeLocation)
}

class DashboardViewModel(application: Application) : AndroidViewModel(application) {

    private val prefsStore = PrayerLocationPreferencesStore(application)
    private val locationTracker = AndroidLocationTracker(application)

    private val _uiState = MutableStateFlow(DashboardUiState())
    val uiState: StateFlow<DashboardUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            val saved = prefsStore.savedPrefs.first()
            val permState = locationTracker.checkPermissionState()
            _uiState.update {
                it.copy(
                    activeLocation = saved.resolvedLocation,
                    manualCityId = saved.manualCityId,
                    selectedMethod = saved.methodSelection,
                    asrSchool = saved.asrSchool,
                    permissionState = permState
                )
            }
            recomputePrayerTimes()

            if (permState == LocationPermissionState.GRANTED &&
                (saved.mode == LocationSourceMode.GPS || !saved.hasExplicitPreference)
            ) {
                detectCurrentLocationAndWatch()
            }
        }
    }

    fun selectLanguage(language: SupportedLanguage) {
        _uiState.update { it.copy(language = language) }
        recomputePrayerTimes()
    }

    fun toggleTheme() {
        _uiState.update { it.copy(darkTheme = !it.darkTheme) }
    }

    fun selectTextScale(scale: TextScalePreference) {
        _uiState.update { it.copy(textScale = scale) }
    }

    fun selectCity(city: CityCoordinate) {
        selectManualCity(city.id)
    }

    fun selectManualCountry(countryCode: String) {
        val city = WorldwideLocationResolver.getCitiesByCountry(countryCode).firstOrNull()
            ?: OfflineContentRepository.worldCities.first()
        selectManualCity(city.id)
    }

    fun selectManualCity(cityId: String) {
        val city = OfflineContentRepository.worldCities.firstOrNull { it.id == cityId }
            ?: OfflineContentRepository.worldCities.first()
        val resolved = WorldwideLocationResolver.fromManualCity(city)
        locationTracker.stopTravelUpdates()
        _uiState.update {
            it.copy(
                activeLocation = resolved,
                manualCityId = city.id,
                locationNotice = null
            )
        }
        recomputePrayerTimes()
        viewModelScope.launch {
            prefsStore.saveResolvedLocation(resolved)
        }
    }

    fun selectCalculationMethod(methodId: PrayerCalculationMethodId) {
        _uiState.update { it.copy(selectedMethod = methodId) }
        recomputePrayerTimes()
        viewModelScope.launch {
            prefsStore.saveMethodAndAsr(methodId, _uiState.value.asrSchool)
        }
    }

    fun selectAsrSchool(school: AsrJuristicSchool) {
        _uiState.update { it.copy(asrSchool = school) }
        recomputePrayerTimes()
        viewModelScope.launch {
            prefsStore.saveMethodAndAsr(_uiState.value.selectedMethod, school)
        }
    }

    fun onPermissionResult(granted: Boolean) {
        if (granted) {
            _uiState.update {
                it.copy(
                    permissionState = LocationPermissionState.GRANTED,
                    locationNotice = null
                )
            }
            detectCurrentLocationAndWatch()
        } else {
            locationTracker.stopTravelUpdates()
            _uiState.update {
                it.copy(
                    permissionState = LocationPermissionState.DENIED,
                    isDetectingLocation = false,
                    locationNotice = "Location permission denied. Select your country and city manually below."
                )
            }
        }
    }

    fun refreshIfPermitted() {
        val perm = locationTracker.checkPermissionState()
        _uiState.update { it.copy(permissionState = perm) }
        if (perm == LocationPermissionState.GRANTED) {
            detectCurrentLocationAndWatch()
        }
    }

    fun refreshOnResume() {
        val perm = locationTracker.checkPermissionState()
        _uiState.update { it.copy(permissionState = perm) }
        if (perm == LocationPermissionState.GRANTED &&
            _uiState.value.activeLocation.mode == LocationSourceMode.GPS
        ) {
            detectCurrentLocationAndWatch()
        } else {
            recomputePrayerTimes()
        }
    }

    private fun detectCurrentLocationAndWatch() {
        viewModelScope.launch {
            _uiState.update { it.copy(isDetectingLocation = true, locationNotice = null) }
            val resolved = locationTracker.fetchCurrentAndResolve()
            if (resolved != null) {
                _uiState.update {
                    it.copy(
                        activeLocation = resolved,
                        isDetectingLocation = false,
                        permissionState = LocationPermissionState.GRANTED,
                        locationNotice = null
                    )
                }
                prefsStore.saveResolvedLocation(resolved)
                recomputePrayerTimes()
            } else {
                _uiState.update {
                    it.copy(
                        isDetectingLocation = false,
                        locationNotice = "GPS fix unavailable right now. Using saved or manual location."
                    )
                }
            }

            locationTracker.startTravelUpdates(
                onLocationMoved = { movedLocation ->
                    _uiState.update {
                        it.copy(
                            activeLocation = movedLocation,
                            locationNotice = null
                        )
                    }
                    prefsStore.saveResolvedLocation(movedLocation)
                    recomputePrayerTimes()
                },
                onCoroutineDispatch = { block ->
                    viewModelScope.launch { block() }
                }
            )
        }
    }

    fun incrementTasbeeh() {
        _uiState.update { it.copy(tasbeehCount = it.tasbeehCount + 1) }
    }

    fun resetTasbeeh() {
        _uiState.update { it.copy(tasbeehCount = 0) }
    }

    fun selectTasbeehPreset(index: Int) {
        if (index in _uiState.value.tasbeehPresets.indices) {
            _uiState.update { it.copy(selectedTasbeehIndex = index, tasbeehCount = 0) }
        }
    }

    fun selectAyah(index: Int) {
        if (index in _uiState.value.verses.indices) {
            _uiState.update { it.copy(selectedAyahIndex = index) }
        }
    }

    private fun recomputePrayerTimes() {
        val state = _uiState.value
        runCatching {
            OfflineAstronomyCalculator.computePrayerTimes(
                location = state.activeLocation,
                instant = Instant.now(),
                methodChoice = state.selectedMethod,
                asrSchool = state.asrSchool,
                language = state.language
            )
        }.onSuccess { snapshot ->
            _uiState.update { it.copy(prayerState = DashboardLoadState.Ready(snapshot)) }
        }.onFailure { error ->
            _uiState.update {
                it.copy(prayerState = DashboardLoadState.Error(error.message ?: "Calculation error"))
            }
        }
    }

    override fun onCleared() {
        super.onCleared()
        locationTracker.stopTravelUpdates()
    }
}
