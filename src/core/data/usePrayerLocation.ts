import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AsrJuristicSchool,
  LocationPermissionStatus,
  PrayerCalculationMethodId,
  ResolvedLocation
} from '../model/types';
import { WORLD_CITIES } from './offlineContent';
import {
  getDeviceTimeZoneId,
  haversineDistanceKm,
  resolveLocationFromGps,
  resolvedLocationFromCity
} from './worldwideLocation';

const STORAGE_PREFS_KEY = 'noor_prayer_location_prefs_v1';
const LEGACY_STORAGE_CITY_KEY = 'noor_selected_city_v1';
const TRAVEL_UPDATE_THRESHOLD_KM = 2.0;

interface PersistedPrayerLocationPrefs {
  hasExplicitChoice: boolean;
  mode: 'gps' | 'manual';
  manualCityId: string;
  lastResolvedLocation: ResolvedLocation | null;
  methodSelection: PrayerCalculationMethodId;
  asrSchool: AsrJuristicSchool;
}

interface PolicyAwareDocument extends Document {
  permissionsPolicy?: { allowsFeature?: (feature: string) => boolean };
  featurePolicy?: { allowsFeature?: (feature: string) => boolean };
}

function isInEmbeddedFrame(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

function isGeolocationBlockedByPolicy(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!window.isSecureContext) return true;
  const doc = document as PolicyAwareDocument;
  const permissionsAllows = doc.permissionsPolicy?.allowsFeature?.('geolocation');
  const featureAllows = doc.featurePolicy?.allowsFeature?.('geolocation');
  return permissionsAllows === false || featureAllows === false;
}

function isPolicyErrorMessage(message: string | undefined): boolean {
  if (!message) return false;
  return /permissions?\s*policy|feature\s*policy|disabled in this document|secure origins/i.test(
    message
  );
}

function detectInitialEnvironmentStatus(): LocationPermissionStatus {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return 'unavailable';
  }
  if (isGeolocationBlockedByPolicy()) {
    return 'preview_blocked';
  }
  return 'prompt';
}

function pickNeutralInitialCity() {
  const legacyId = localStorage.getItem(LEGACY_STORAGE_CITY_KEY);
  if (legacyId) {
    const legacyMatch = WORLD_CITIES.find((c) => c.id === legacyId);
    if (legacyMatch) return legacyMatch;
  }
  const tz = getDeviceTimeZoneId();
  const tzMatch = WORLD_CITIES.find((c) => c.timeZoneId === tz);
  if (tzMatch) return tzMatch;

  // Global neutral fallback when timezone doesn't map directly (e.g. UTC in headless browser)
  return WORLD_CITIES.find((c) => c.id === 'makkah') ?? WORLD_CITIES[0];
}

function loadSavedPrefs(): PersistedPrayerLocationPrefs {
  const fallbackCity = pickNeutralInitialCity();
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedPrayerLocationPrefs>;
      const manualCityId =
        parsed.manualCityId && WORLD_CITIES.some((c) => c.id === parsed.manualCityId)
          ? parsed.manualCityId
          : fallbackCity.id;
      const mode = parsed.mode === 'gps' || parsed.mode === 'manual' ? parsed.mode : 'manual';
      const methodSelection = parsed.methodSelection || 'AUTO';
      const asrSchool = parsed.asrSchool === 'hanafi' ? 'hanafi' : 'standard';
      const lastResolvedLocation =
        parsed.lastResolvedLocation &&
        typeof parsed.lastResolvedLocation.latitude === 'number' &&
        typeof parsed.lastResolvedLocation.longitude === 'number'
          ? parsed.lastResolvedLocation
          : resolvedLocationFromCity(
              WORLD_CITIES.find((c) => c.id === manualCityId) ?? fallbackCity
            );
      return {
        hasExplicitChoice: Boolean(parsed.hasExplicitChoice),
        mode,
        manualCityId,
        lastResolvedLocation,
        methodSelection,
        asrSchool
      };
    }
  } catch {
    // Ignore malformed preferences
  }

  return {
    hasExplicitChoice: false,
    mode: 'manual',
    manualCityId: fallbackCity.id,
    lastResolvedLocation: resolvedLocationFromCity(fallbackCity),
    methodSelection: 'AUTO',
    asrSchool: 'standard'
  };
}

export function usePrayerLocation() {
  const [prefs, setPrefs] = useState<PersistedPrayerLocationPrefs>(() => loadSavedPrefs());
  const [permissionStatus, setPermissionStatus] = useState<LocationPermissionStatus>(() =>
    detectInitialEnvironmentStatus()
  );
  const [isDetecting, setIsDetecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastCoordRef = useRef<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    if (!prefs.hasExplicitChoice) return;
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
      localStorage.setItem(LEGACY_STORAGE_CITY_KEY, prefs.manualCityId);
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const applyGpsCoordinates = useCallback(async (latitude: number, longitude: number) => {
    const resolved = await resolveLocationFromGps(latitude, longitude, {
      allowNetworkLookup: true,
      timeoutMs: 2500
    });
    lastCoordRef.current = { lat: latitude, lon: longitude };
    setPermissionStatus('granted');
    setStatusMessage(null);
    setPrefs((prev) => ({
      ...prev,
      hasExplicitChoice: true,
      mode: 'gps',
      lastResolvedLocation: resolved
    }));
  }, []);

  const handleGeolocationError = useCallback(
    (err: GeolocationPositionError, requestStartedAtMs: number) => {
      setIsDetecting(false);
      const elapsedMs = Date.now() - requestStartedAtMs;
      const inIframe = isInEmbeddedFrame();
      const blockedByPolicy =
        isGeolocationBlockedByPolicy() ||
        isPolicyErrorMessage(err.message) ||
        (inIframe && err.code === err.PERMISSION_DENIED && elapsedMs < 60);

      if (blockedByPolicy) {
        setPermissionStatus('preview_blocked');
        setStatusMessage(null);
        return;
      }

      if (err.code === err.PERMISSION_DENIED) {
        setPermissionStatus('denied');
        setStatusMessage(null);
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        setStatusMessage(
          'Browser GPS signal is currently unavailable. Manual country and city selection remains active.'
        );
      } else {
        setStatusMessage(
          'GPS location request timed out. You can retry or select your country and city manually.'
        );
      }
    },
    []
  );

  const stopWatching = useCallback(() => {
    if (
      watchIdRef.current !== null &&
      typeof navigator !== 'undefined' &&
      'geolocation' in navigator
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startWatchingTravel = useCallback(() => {
    if (
      typeof navigator === 'undefined' ||
      !('geolocation' in navigator) ||
      watchIdRef.current !== null
    ) {
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const last = lastCoordRef.current;
        const movedKm = last
          ? haversineDistanceKm(last.lat, last.lon, latitude, longitude)
          : Number.POSITIVE_INFINITY;
        if (movedKm >= TRAVEL_UPDATE_THRESHOLD_KM) {
          await applyGpsCoordinates(latitude, longitude);
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          if (isGeolocationBlockedByPolicy() || isPolicyErrorMessage(err.message)) {
            setPermissionStatus('preview_blocked');
          } else {
            setPermissionStatus('denied');
          }
          stopWatching();
        }
      },
      {
        enableHighAccuracy: false,
        maximumAge: 60_000,
        timeout: 15_000
      }
    );
  }, [applyGpsCoordinates, stopWatching]);

  const requestGpsDetection = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionStatus('unavailable');
      setStatusMessage(null);
      return;
    }
    if (!window.isSecureContext || isGeolocationBlockedByPolicy()) {
      setPermissionStatus('preview_blocked');
      setStatusMessage(null);
      return;
    }

    setIsDetecting(true);
    setStatusMessage(null);
    const requestStartedAtMs = Date.now();
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await applyGpsCoordinates(pos.coords.latitude, pos.coords.longitude);
          startWatchingTravel();
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        handleGeolocationError(err, requestStartedAtMs);
      },
      {
        enableHighAccuracy: false,
        maximumAge: 30_000,
        timeout: 12_000
      }
    );
  }, [applyGpsCoordinates, handleGeolocationError, startWatchingTravel]);

  const selectManualCity = useCallback(
    (cityId: string) => {
      const city = WORLD_CITIES.find((c) => c.id === cityId) ?? WORLD_CITIES[0];
      stopWatching();
      lastCoordRef.current = null;
      setStatusMessage(null);
      setPrefs((prev) => ({
        ...prev,
        hasExplicitChoice: true,
        mode: 'manual',
        manualCityId: city.id,
        lastResolvedLocation: resolvedLocationFromCity(city)
      }));
    },
    [stopWatching]
  );

  const selectManualCountry = useCallback(
    (countryCode: string) => {
      const firstCityInCountry =
        WORLD_CITIES.find((c) => c.countryCode === countryCode) ?? WORLD_CITIES[0];
      selectManualCity(firstCityInCountry.id);
    },
    [selectManualCity]
  );

  const selectMethod = useCallback((methodSelection: PrayerCalculationMethodId) => {
    setPrefs((prev) => ({ ...prev, hasExplicitChoice: true, methodSelection }));
  }, []);

  const selectAsrSchool = useCallback((asrSchool: AsrJuristicSchool) => {
    setPrefs((prev) => ({ ...prev, hasExplicitChoice: true, asrSchool }));
  }, []);

  // Inspect Permissions API on mount; auto-detect ONLY if already granted and not blocked by policy.
  // Never emit a false 'denied' status before permission has actually been requested.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionStatus('unavailable');
      return;
    }
    if (isGeolocationBlockedByPolicy()) {
      setPermissionStatus('preview_blocked');
      return;
    }

    let permStatusObj: PermissionStatus | null = null;
    const shouldAutoDetect = prefs.mode === 'gps' || !prefs.hasExplicitChoice;
    const handlePermChange = () => {
      if (!permStatusObj) return;
      if (isGeolocationBlockedByPolicy()) {
        setPermissionStatus('preview_blocked');
        stopWatching();
        return;
      }
      const state = permStatusObj.state;
      if (state === 'granted') {
        setPermissionStatus('granted');
        if (shouldAutoDetect) requestGpsDetection();
      } else if (state === 'prompt') {
        setPermissionStatus('prompt');
      } else if (state === 'denied') {
        stopWatching();
      }
    };

    if ('permissions' in navigator && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          permStatusObj = status;
          if (isGeolocationBlockedByPolicy()) {
            setPermissionStatus('preview_blocked');
            return;
          }
          if (status.state === 'granted') {
            setPermissionStatus('granted');
            if (shouldAutoDetect) {
              requestGpsDetection();
            }
          } else {
            // Keep 'prompt' until the user explicitly requests GPS so we never show false 'denied'.
            setPermissionStatus('prompt');
          }
          status.addEventListener('change', handlePermChange);
        })
        .catch(() => {
          // Permissions API unavailable; keep 'prompt' and let explicit button call getCurrentPosition
        });
    }

    return () => {
      permStatusObj?.removeEventListener('change', handlePermChange);
      stopWatching();
    };
  }, [prefs.hasExplicitChoice, prefs.mode, requestGpsDetection, stopWatching]);

  // Re-check location on resume/focus when using GPS mode so travelers get instant updates
  useEffect(() => {
    if (prefs.mode !== 'gps' || permissionStatus !== 'granted') return;

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        requestGpsDetection();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [prefs.mode, permissionStatus, requestGpsDetection]);

  const activeLocation: ResolvedLocation =
    prefs.lastResolvedLocation ??
    resolvedLocationFromCity(
      WORLD_CITIES.find((c) => c.id === prefs.manualCityId) ?? WORLD_CITIES[0]
    );

  return {
    mode: prefs.mode,
    permissionStatus,
    isDetecting,
    statusMessage,
    activeLocation,
    manualCityId: prefs.manualCityId,
    methodSelection: prefs.methodSelection,
    asrSchool: prefs.asrSchool,
    requestGpsDetection,
    selectManualCity,
    selectManualCountry,
    selectMethod,
    selectAsrSchool
  };
}
