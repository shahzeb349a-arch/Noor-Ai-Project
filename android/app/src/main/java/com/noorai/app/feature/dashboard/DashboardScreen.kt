package com.noorai.app.feature.dashboard

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.noorai.app.R
import com.noorai.app.core.data.WorldwideLocationResolver
import com.noorai.app.core.designsystem.LocalNoorColors
import com.noorai.app.core.designsystem.NoorIndoPakQuranFontFamily
import com.noorai.app.core.model.AsrJuristicSchool
import com.noorai.app.core.model.LocationPermissionState
import com.noorai.app.core.model.LocationSourceMode
import com.noorai.app.core.model.ModuleAvailability
import com.noorai.app.core.model.PrayerCalculationMethodId
import com.noorai.app.core.model.SupportedLanguage
import com.noorai.app.core.ui.NoorLargeActionButton
import com.noorai.app.core.ui.NoorSectionHeading
import com.noorai.app.core.ui.NoorSourceAttributionLine
import com.noorai.app.core.ui.NoorSurfaceCard

@Composable
fun DashboardScreen(
    uiState: DashboardUiState,
    widthSizeClass: WindowWidthSizeClass,
    onIncrementTasbeeh: () -> Unit,
    onResetTasbeeh: () -> Unit,
    onSelectNextAyah: () -> Unit,
    onPermissionResult: (Boolean) -> Unit = {},
    onRefreshGps: () -> Unit = {},
    onSelectManualCountry: (String) -> Unit = {},
    onSelectManualCity: (String) -> Unit = {},
    onSelectCalculationMethod: (PrayerCalculationMethodId) -> Unit = {},
    onSelectAsrSchool: (AsrJuristicSchool) -> Unit = {},
    modifier: Modifier = Modifier
) {
    val horizontalPadding = if (widthSizeClass == WindowWidthSizeClass.Compact) 16.dp else 28.dp
    val activeVerse = uiState.verses[uiState.selectedAyahIndex]
    val activeTasbeeh = uiState.tasbeehPresets[uiState.selectedTasbeehIndex]

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val granted =
            grants[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        onPermissionResult(granted)
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = horizontalPadding, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = stringResource(R.string.greeting_salam),
                    style = MaterialTheme.typography.displaySmall,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "${stringResource(R.string.subtitle_foundation)} · ${stringResource(R.string.offline_ready)}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            NoorSurfaceCard {
                NoorSectionHeading(
                    title = stringResource(R.string.section_quran_sample),
                    subtitle = "Surah Al-Fatihah (${activeVerse.ayahNumber} / ${uiState.verses.size})"
                )
                NoorSourceAttributionLine(
                    sourceType = activeVerse.sourceType,
                    citation = activeVerse.sourceCitation
                )
                Text(
                    text = activeVerse.arabicUthmani,
                    fontFamily = NoorIndoPakQuranFontFamily,
                    fontSize = 26.sp,
                    lineHeight = 46.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = when (uiState.language) {
                        SupportedLanguage.URDU -> activeVerse.translationUr
                        SupportedLanguage.ARABIC -> activeVerse.arabicUthmani
                        SupportedLanguage.ENGLISH -> activeVerse.translationEn
                    },
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                NoorLargeActionButton(
                    label = "Next Ayah",
                    onClick = onSelectNextAyah
                )
            }
        }

        item {
            WorldwidePrayerLocationCard(
                uiState = uiState,
                onRequestGpsClick = {
                    if (uiState.permissionState == LocationPermissionState.GRANTED) {
                        onRefreshGps()
                    } else {
                        permissionLauncher.launch(
                            arrayOf(
                                Manifest.permission.ACCESS_COARSE_LOCATION,
                                Manifest.permission.ACCESS_FINE_LOCATION
                            )
                        )
                    }
                },
                onSelectManualCountry = onSelectManualCountry,
                onSelectManualCity = onSelectManualCity,
                onSelectCalculationMethod = onSelectCalculationMethod,
                onSelectAsrSchool = onSelectAsrSchool
            )
        }

        item {
            NoorSurfaceCard {
                NoorSectionHeading(
                    title = stringResource(R.string.section_tasbeeh),
                    subtitle = "${activeTasbeeh.transliteration} · Target ${activeTasbeeh.defaultTarget}"
                )
                Text(
                    text = activeTasbeeh.arabic,
                    style = MaterialTheme.typography.headlineMedium
                )
                Text(
                    text = "${uiState.tasbeehCount} / ${activeTasbeeh.defaultTarget}",
                    style = MaterialTheme.typography.displaySmall,
                    color = MaterialTheme.colorScheme.primary
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    NoorLargeActionButton(
                        label = "Count",
                        onClick = onIncrementTasbeeh,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedButton(
                        onClick = onResetTasbeeh
                    ) {
                        Text("Reset")
                    }
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(4.dp))
            NoorSectionHeading(
                title = stringResource(R.string.section_modules),
                subtitle = "Sequential build plan — future modules remain unimplemented until verified"
            )
        }

        items(uiState.modules, key = { it.id }) { module ->
            val statusLabel = if (module.availability == ModuleAvailability.FOUNDATION_READY) {
                stringResource(R.string.status_foundation_ready)
            } else {
                stringResource(R.string.status_planned)
            }
            NoorSurfaceCard {
                Text(
                    text = "${module.sequenceOrder.toString().padStart(2, '0')}. ${module.titleEn}",
                    style = MaterialTheme.typography.titleMedium
                )
                Text(
                    text = module.summaryEn,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                HorizontalDivider(color = LocalNoorColors.current.hairline)
                Text(
                    text = "$statusLabel · ${if (module.offlineCapable) "Offline Capable" else "Secure Backend Required"}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}

@Composable
private fun WorldwidePrayerLocationCard(
    uiState: DashboardUiState,
    onRequestGpsClick: () -> Unit,
    onSelectManualCountry: (String) -> Unit,
    onSelectManualCity: (String) -> Unit,
    onSelectCalculationMethod: (PrayerCalculationMethodId) -> Unit,
    onSelectAsrSchool: (AsrJuristicSchool) -> Unit
) {
    val countries = remember { WorldwideLocationResolver.getCountries() }
    val manualCountryCode = remember(uiState.manualCityId, uiState.activeLocation) {
        val manualCity = WorldwideLocationResolver.getCitiesByCountry(uiState.activeLocation.countryCode)
            .firstOrNull { it.id == uiState.manualCityId }
        manualCity?.countryCode ?: countries.firstOrNull { country ->
            WorldwideLocationResolver.getCitiesByCountry(country.countryCode).any { it.id == uiState.manualCityId }
        }?.countryCode ?: "AE"
    }
    val citiesInCountry = remember(manualCountryCode) {
        WorldwideLocationResolver.getCitiesByCountry(manualCountryCode)
    }

    var countryMenuExpanded by remember { mutableStateOf(false) }
    var cityMenuExpanded by remember { mutableStateOf(false) }
    var methodMenuExpanded by remember { mutableStateOf(false) }

    val statusLabel = when {
        uiState.activeLocation.mode == LocationSourceMode.GPS &&
            uiState.permissionState == LocationPermissionState.GRANTED -> "Status: GPS detected"
        uiState.permissionState == LocationPermissionState.DENIED ||
            uiState.permissionState == LocationPermissionState.UNAVAILABLE ->
            "Status: Permission unavailable / denied"
        else -> "Status: Manually selected"
    }

    val activeCity = uiState.selectedCity
    val displayLocation = buildString {
        append(
            when (uiState.language) {
                SupportedLanguage.URDU -> uiState.activeLocation.cityNameUr
                SupportedLanguage.ARABIC -> uiState.activeLocation.cityNameAr
                SupportedLanguage.ENGLISH -> uiState.activeLocation.cityName
            }
        )
        if (uiState.activeLocation.regionName.isNotBlank() &&
            uiState.activeLocation.regionName != uiState.activeLocation.cityName
        ) {
            append(", ${uiState.activeLocation.regionName}")
        }
        val countryDisplay = when (uiState.language) {
            SupportedLanguage.URDU -> uiState.activeLocation.countryNameUr
            SupportedLanguage.ARABIC -> uiState.activeLocation.countryNameAr
            SupportedLanguage.ENGLISH -> uiState.activeLocation.countryName
        }
        if (countryDisplay.isNotBlank()) {
            append(", $countryDisplay")
        }
    }

    NoorSurfaceCard {
        NoorSectionHeading(
            title = stringResource(R.string.section_prayer_qibla),
            subtitle = displayLocation
        )

        Text(
            text = statusLabel,
            style = MaterialTheme.typography.labelLarge,
            color = if (uiState.activeLocation.mode == LocationSourceMode.GPS) {
                MaterialTheme.colorScheme.primary
            } else {
                LocalNoorColors.current.gold
            }
        )

        uiState.locationNotice?.let { notice ->
            Text(
                text = notice,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        } ?: run {
            if (uiState.permissionState == LocationPermissionState.NEEDS_PERMISSION &&
                uiState.activeLocation.mode != LocationSourceMode.GPS
            ) {
                Text(
                    text = "Allow location access for automatic local prayer times when home or travelling.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        NoorLargeActionButton(
            label = when {
                uiState.isDetectingLocation -> "Detecting GPS Location…"
                uiState.activeLocation.mode == LocationSourceMode.GPS -> "Refresh GPS Location"
                else -> "Use GPS Location"
            },
            onClick = onRequestGpsClick
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(modifier = Modifier.weight(1f)) {
                val activeCountry = countries.firstOrNull { it.countryCode == manualCountryCode }
                OutlinedButton(
                    onClick = { countryMenuExpanded = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = activeCountry?.nameEn ?: "Country",
                        maxLines = 1
                    )
                }
                DropdownMenu(
                    expanded = countryMenuExpanded,
                    onDismissRequest = { countryMenuExpanded = false }
                ) {
                    countries.forEach { country ->
                        DropdownMenuItem(
                            text = { Text(country.nameEn) },
                            onClick = {
                                countryMenuExpanded = false
                                onSelectManualCountry(country.countryCode)
                            }
                        )
                    }
                }
            }

            Box(modifier = Modifier.weight(1f)) {
                val manualCity = citiesInCountry.firstOrNull { it.id == uiState.manualCityId }
                    ?: activeCity
                OutlinedButton(
                    onClick = { cityMenuExpanded = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = manualCity.nameEn,
                        maxLines = 1
                    )
                }
                DropdownMenu(
                    expanded = cityMenuExpanded,
                    onDismissRequest = { cityMenuExpanded = false }
                ) {
                    citiesInCountry.forEach { city ->
                        DropdownMenuItem(
                            text = { Text(city.nameEn) },
                            onClick = {
                                cityMenuExpanded = false
                                onSelectManualCity(city.id)
                            }
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(modifier = Modifier.weight(1f)) {
                OutlinedButton(
                    onClick = { methodMenuExpanded = true },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (uiState.selectedMethod == PrayerCalculationMethodId.AUTO) {
                            "Method: Auto"
                        } else {
                            "Method: ${uiState.selectedMethod.name}"
                        },
                        maxLines = 1
                    )
                }
                DropdownMenu(
                    expanded = methodMenuExpanded,
                    onDismissRequest = { methodMenuExpanded = false }
                ) {
                    DropdownMenuItem(
                        text = { Text("Auto (Recommended for country)") },
                        onClick = {
                            methodMenuExpanded = false
                            onSelectCalculationMethod(PrayerCalculationMethodId.AUTO)
                        }
                    )
                    WorldwideLocationResolver.orderedSelectableMethods.forEach { methodId ->
                        val spec = WorldwideLocationResolver.calculationMethods[methodId]
                        if (spec != null) {
                            DropdownMenuItem(
                                text = { Text(spec.nameEn) },
                                onClick = {
                                    methodMenuExpanded = false
                                    onSelectCalculationMethod(methodId)
                                }
                            )
                        }
                    }
                }
            }

            OutlinedButton(
                onClick = {
                    val next = if (uiState.asrSchool == AsrJuristicSchool.STANDARD) {
                        AsrJuristicSchool.HANAFI
                    } else {
                        AsrJuristicSchool.STANDARD
                    }
                    onSelectAsrSchool(next)
                },
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = if (uiState.asrSchool == AsrJuristicSchool.HANAFI) {
                        "Asr: Hanafi"
                    } else {
                        "Asr: Standard"
                    },
                    maxLines = 1
                )
            }
        }

        when (val state = uiState.prayerState) {
            is DashboardLoadState.Loading -> {
                CircularProgressIndicator()
            }
            is DashboardLoadState.Error -> {
                Text(
                    text = state.message,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodyMedium
                )
            }
            is DashboardLoadState.Ready -> {
                val snap = state.snapshot
                Text(
                    text = "${snap.timeZoneId} · ${snap.localDateIso} ${snap.localTimeFormatted}" +
                        if (snap.isDstActive) " · DST Active" else "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = "Fajr ${snap.fajr} · Sunrise ${snap.sunrise} · Dhuhr ${snap.dhuhr} · Asr ${snap.asr} · Maghrib ${snap.maghrib} · Isha ${snap.isha}",
                    style = MaterialTheme.typography.bodyLarge,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "Qibla Bearing: ${snap.qiblaBearingDegrees}° · ${snap.calculationMethodLabel}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = LocalNoorColors.current.gold
                )
            }
        }
    }
}
