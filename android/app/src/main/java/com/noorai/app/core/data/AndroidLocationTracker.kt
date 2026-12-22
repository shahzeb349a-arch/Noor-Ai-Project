package com.noorai.app.core.data

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Looper
import androidx.core.content.ContextCompat
import com.noorai.app.core.model.LocationPermissionState
import com.noorai.app.core.model.LocationSourceMode
import com.noorai.app.core.model.ResolvedLocation
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.time.ZoneId
import java.util.Locale
import kotlin.coroutines.resume

class AndroidLocationTracker(private val context: Context) {

    private val locationManager: LocationManager? =
        context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager

    private var activeListener: LocationListener? = null
    private var lastDispatchedCoord: Pair<Double, Double>? = null

    fun checkPermissionState(): LocationPermissionState {
        if (locationManager == null) return LocationPermissionState.UNAVAILABLE
        val fineGranted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return if (fineGranted || coarseGranted) {
            LocationPermissionState.GRANTED
        } else {
            LocationPermissionState.NEEDS_PERMISSION
        }
    }

    @SuppressLint("MissingPermission")
    suspend fun fetchCurrentAndResolve(): ResolvedLocation? {
        if (checkPermissionState() != LocationPermissionState.GRANTED) return null
        val manager = locationManager ?: return null

        val bestLastKnown = pickBestLastKnownLocation(manager)
        if (bestLastKnown != null) {
            lastDispatchedCoord = bestLastKnown.latitude to bestLastKnown.longitude
            return resolveAndroidLocation(bestLastKnown)
        }

        val fresh = requestSingleFix(manager) ?: return null
        lastDispatchedCoord = fresh.latitude to fresh.longitude
        return resolveAndroidLocation(fresh)
    }

    @SuppressLint("MissingPermission")
    fun startTravelUpdates(
        minDistanceMeters: Float = 2000f,
        minTimeMs: Long = 60_000L,
        onLocationMoved: suspend (ResolvedLocation) -> Unit,
        onCoroutineDispatch: (suspend () -> Unit) -> Unit
    ) {
        if (checkPermissionState() != LocationPermissionState.GRANTED) return
        val manager = locationManager ?: return
        stopTravelUpdates()

        val listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                val prev = lastDispatchedCoord
                val movedKm = if (prev != null) {
                    WorldwideLocationResolver.haversineDistanceKm(
                        prev.first,
                        prev.second,
                        location.latitude,
                        location.longitude
                    )
                } else {
                    Double.POSITIVE_INFINITY
                }
                if (movedKm >= minDistanceMeters / 1000.0) {
                    lastDispatchedCoord = location.latitude to location.longitude
                    onCoroutineDispatch {
                        val resolved = resolveAndroidLocation(location)
                        onLocationMoved(resolved)
                    }
                }
            }

            @Deprecated("Required for older Android API callbacks")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) = Unit
            override fun onProviderEnabled(provider: String) = Unit
            override fun onProviderDisabled(provider: String) = Unit
        }

        activeListener = listener
        for (provider in candidateProviders(manager)) {
            runCatching {
                manager.requestLocationUpdates(
                    provider,
                    minTimeMs,
                    minDistanceMeters,
                    listener,
                    Looper.getMainLooper()
                )
            }
        }
    }

    fun stopTravelUpdates() {
        val manager = locationManager ?: return
        val listener = activeListener ?: return
        runCatching { manager.removeUpdates(listener) }
        activeListener = null
    }

    private suspend fun resolveAndroidLocation(location: Location): ResolvedLocation {
        val lat = location.latitude
        val lon = location.longitude
        val deviceTz = runCatching { ZoneId.systemDefault().id }.getOrNull()
        val offlineFallback = WorldwideLocationResolver.resolveCoordinatesOffline(lat, lon, deviceTz)

        val (_, nearestDistKm) = WorldwideLocationResolver.findNearestCity(lat, lon)
        if (nearestDistKm <= 25.0 || !Geocoder.isPresent()) {
            return offlineFallback
        }

        val geocoded = reverseGeocodeAddress(lat, lon) ?: return offlineFallback
        val countryCode = geocoded.countryCode?.uppercase() ?: offlineFallback.countryCode
        val city = geocoded.locality?.takeIf { it.isNotBlank() }
            ?: geocoded.subAdminArea?.takeIf { it.isNotBlank() }
            ?: geocoded.adminArea?.takeIf { it.isNotBlank() }
            ?: offlineFallback.cityName
        val region = geocoded.adminArea?.takeIf { it.isNotBlank() } ?: offlineFallback.regionName
        val countryName = geocoded.countryName?.takeIf { it.isNotBlank() } ?: offlineFallback.countryName
        val resolvedTz = WorldwideLocationResolver.resolveTimeZoneId(lat, lon, countryCode, deviceTz)

        return ResolvedLocation(
            mode = LocationSourceMode.GPS,
            cityName = city,
            regionName = region,
            countryCode = countryCode,
            countryName = countryName,
            latitude = lat,
            longitude = lon,
            timeZoneId = resolvedTz,
            resolvedAtEpochMs = System.currentTimeMillis(),
            isApproximateMatch = false
        )
    }

    @SuppressLint("MissingPermission")
    private fun pickBestLastKnownLocation(manager: LocationManager): Location? {
        var best: Location? = null
        for (provider in candidateProviders(manager)) {
            val candidate = runCatching { manager.getLastKnownLocation(provider) }.getOrNull()
            if (candidate != null && (best == null || candidate.time > best.time)) {
                best = candidate
            }
        }
        return best
    }

    @SuppressLint("MissingPermission")
    private suspend fun requestSingleFix(manager: LocationManager): Location? {
        val provider = candidateProviders(manager).firstOrNull() ?: return null
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            suspendCancellableCoroutine { cont ->
                val cancelSignal = android.os.CancellationSignal()
                cont.invokeOnCancellation { cancelSignal.cancel() }
                runCatching {
                    manager.getCurrentLocation(
                        provider,
                        cancelSignal,
                        ContextCompat.getMainExecutor(context)
                    ) { location ->
                        if (cont.isActive) cont.resume(location)
                    }
                }.onFailure {
                    if (cont.isActive) cont.resume(null)
                }
            }
        } else {
            @Suppress("DEPRECATION")
            suspendCancellableCoroutine { cont ->
                val listener = object : LocationListener {
                    override fun onLocationChanged(location: Location) {
                        runCatching { manager.removeUpdates(this) }
                        if (cont.isActive) cont.resume(location)
                    }
                }
                cont.invokeOnCancellation { runCatching { manager.removeUpdates(listener) } }
                runCatching {
                    manager.requestSingleUpdate(provider, listener, Looper.getMainLooper())
                }.onFailure {
                    if (cont.isActive) cont.resume(null)
                }
            }
        }
    }

    private fun candidateProviders(manager: LocationManager): List<String> {
        val list = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (manager.isProviderEnabled(LocationManager.FUSED_PROVIDER)) {
                list.add(LocationManager.FUSED_PROVIDER)
            }
        }
        if (manager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            list.add(LocationManager.GPS_PROVIDER)
        }
        if (manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
            list.add(LocationManager.NETWORK_PROVIDER)
        }
        return list
    }

    private suspend fun reverseGeocodeAddress(latitude: Double, longitude: Double): Address? =
        withContext(Dispatchers.IO) {
            runCatching {
                val geocoder = Geocoder(context, Locale.ENGLISH)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    suspendCancellableCoroutine { cont ->
                        geocoder.getFromLocation(latitude, longitude, 1) { addresses ->
                            if (cont.isActive) cont.resume(addresses.firstOrNull())
                        }
                    }
                } else {
                    @Suppress("DEPRECATION")
                    geocoder.getFromLocation(latitude, longitude, 1)?.firstOrNull()
                }
            }.getOrNull()
        }
}
