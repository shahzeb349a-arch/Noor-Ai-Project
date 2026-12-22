import type {
  CityCoordinate,
  ConcretePrayerMethodId,
  LanguageCode,
  PrayerCalculationMethodId,
  PrayerCalculationMethodSpec,
  ResolvedLocation
} from '../model/types';
import { WORLD_CITIES } from './offlineContent.ts';

export const PRAYER_CALCULATION_METHODS: Record<
  ConcretePrayerMethodId,
  PrayerCalculationMethodSpec
> = {
  UAE: {
    id: 'UAE',
    nameEn: 'UAE / Dubai (IACAD · 18.2° / 18.2°)',
    nameUr: 'متحدہ عرب امارات / دبئی (IACAD · 18.2° / 18.2°)',
    nameAr: 'الإمارات / دبي (الشؤون الإسلامية · 18.2° / 18.2°)',
    fajrAngle: 18.2,
    ishaAngle: 18.2,
    ishaIntervalMinutes: null,
    adjustmentsMinutes: { sunrise: -3, dhuhr: 3, asr: 3, maghrib: 3 },
    authorityNoteEn: 'Standard Dubai / UAE Islamic Affairs & Charitable Activities angles'
  },
  UMM_AL_QURA: {
    id: 'UMM_AL_QURA',
    nameEn: 'Umm al-Qura, Makkah (18.5° / 90 min)',
    nameUr: 'ام القریٰ، مکہ مکرمہ (18.5° / 90 منٹ)',
    nameAr: 'أم القرى، مكة المكرمة (18.5° / 90 دقيقة)',
    fajrAngle: 18.5,
    ishaAngle: null,
    ishaIntervalMinutes: 90,
    authorityNoteEn: 'Saudi Arabia official Hijri & prayer calendar parameters'
  },
  GULF: {
    id: 'GULF',
    nameEn: 'Gulf Region (19.5° / 90 min)',
    nameUr: 'خلیجی خطہ (19.5° / 90 منٹ)',
    nameAr: 'دول الخليج (19.5° / 90 دقيقة)',
    fajrAngle: 19.5,
    ishaAngle: null,
    ishaIntervalMinutes: 90,
    authorityNoteEn: 'Gulf states regional convention'
  },
  KARACHI: {
    id: 'KARACHI',
    nameEn: 'University of Islamic Sciences, Karachi (18° / 18°)',
    nameUr: 'جامعۃ العلوم الاسلامیہ کراچی (18° / 18°)',
    nameAr: 'جامعة العلوم الإسلامية بكراتشي (18° / 18°)',
    fajrAngle: 18.0,
    ishaAngle: 18.0,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Widely used in Pakistan, India, Bangladesh, and South Asia'
  },
  MWL: {
    id: 'MWL',
    nameEn: 'Muslim World League (18° / 17°)',
    nameUr: 'رابطہ عالمِ اسلامی (18° / 17°)',
    nameAr: 'رابطة العالم الإسلامي (18° / 17°)',
    fajrAngle: 18.0,
    ishaAngle: 17.0,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Standard international method for UK, Europe, and global fallback'
  },
  ISNA: {
    id: 'ISNA',
    nameEn: 'ISNA · North America (15° / 15°)',
    nameUr: 'اسنا · شمالی امریکہ (15° / 15°)',
    nameAr: 'الجمعية الإسلامية لأمريكا الشمالية (15° / 15°)',
    fajrAngle: 15.0,
    ishaAngle: 15.0,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Islamic Society of North America standard for US & Canada'
  },
  EGYPT: {
    id: 'EGYPT',
    nameEn: 'Egyptian General Authority (19.5° / 17.5°)',
    nameUr: 'مصری جنرل اتھارٹی (19.5° / 17.5°)',
    nameAr: 'الهيئة المصرية العامة للمساحة (19.5° / 17.5°)',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Used across Egypt, Levant, North & West Africa'
  },
  TURKEY: {
    id: 'TURKEY',
    nameEn: 'Diyanet İşleri, Türkiye (18° / 17°)',
    nameUr: 'دیانت، ترکیہ (18° / 17°)',
    nameAr: 'رئاسة الشؤون الدينية، تركيا (18° / 17°)',
    fajrAngle: 18.0,
    ishaAngle: 17.0,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Turkish Presidency of Religious Affairs'
  },
  SINGAPORE: {
    id: 'SINGAPORE',
    nameEn: 'MUIS / JAKIM · Southeast Asia (20° / 18°)',
    nameUr: 'میوس / جاکم · جنوب مشرقی ایشیا (20° / 18°)',
    nameAr: 'سنغافورة وماليزيا وإندونيسيا (20° / 18°)',
    fajrAngle: 20.0,
    ishaAngle: 18.0,
    ishaIntervalMinutes: null,
    authorityNoteEn: 'Singapore, Malaysia, Indonesia, and Brunei standard angles'
  }
};

export const PRAYER_METHOD_ORDER: ConcretePrayerMethodId[] = [
  'UAE',
  'UMM_AL_QURA',
  'GULF',
  'MWL',
  'KARACHI',
  'ISNA',
  'EGYPT',
  'TURKEY',
  'SINGAPORE'
];

const COUNTRY_METHOD_MAP: Record<string, ConcretePrayerMethodId> = {
  AE: 'UAE',
  SA: 'UMM_AL_QURA',
  YE: 'UMM_AL_QURA',
  KW: 'GULF',
  QA: 'GULF',
  BH: 'GULF',
  OM: 'GULF',
  PK: 'KARACHI',
  IN: 'KARACHI',
  BD: 'KARACHI',
  AF: 'KARACHI',
  US: 'ISNA',
  CA: 'ISNA',
  EG: 'EGYPT',
  LY: 'EGYPT',
  SD: 'EGYPT',
  JO: 'EGYPT',
  PS: 'EGYPT',
  SY: 'EGYPT',
  LB: 'EGYPT',
  IQ: 'EGYPT',
  DZ: 'EGYPT',
  MA: 'EGYPT',
  TN: 'EGYPT',
  NG: 'EGYPT',
  TR: 'TURKEY',
  SG: 'SINGAPORE',
  MY: 'SINGAPORE',
  ID: 'SINGAPORE',
  BN: 'SINGAPORE'
};

const SINGLE_TZ_BY_COUNTRY: Record<string, string> = {
  AE: 'Asia/Dubai',
  SA: 'Asia/Riyadh',
  QA: 'Asia/Qatar',
  KW: 'Asia/Kuwait',
  BH: 'Asia/Bahrain',
  OM: 'Asia/Muscat',
  PK: 'Asia/Karachi',
  IN: 'Asia/Kolkata',
  BD: 'Asia/Dhaka',
  GB: 'Europe/London',
  FR: 'Europe/Paris',
  DE: 'Europe/Berlin',
  NL: 'Europe/Amsterdam',
  ES: 'Europe/Madrid',
  IT: 'Europe/Rome',
  NO: 'Europe/Oslo',
  EG: 'Africa/Cairo',
  TR: 'Europe/Istanbul',
  JO: 'Asia/Amman',
  MA: 'Africa/Casablanca',
  NG: 'Africa/Lagos',
  ZA: 'Africa/Johannesburg',
  MY: 'Asia/Kuala_Lumpur',
  SG: 'Asia/Singapore',
  JP: 'Asia/Tokyo',
  NZ: 'Pacific/Auckland'
};

export interface CountryOption {
  countryCode: string;
  nameEn: string;
  nameUr: string;
  nameAr: string;
}

export function getWorldCountries(): CountryOption[] {
  const seen = new Map<string, CountryOption>();
  for (const city of WORLD_CITIES) {
    if (!seen.has(city.countryCode)) {
      seen.set(city.countryCode, {
        countryCode: city.countryCode,
        nameEn: city.countryEn,
        nameUr: city.countryUr,
        nameAr: city.countryAr
      });
    }
  }
  return Array.from(seen.values());
}

export function getCitiesByCountry(countryCode: string): CityCoordinate[] {
  return WORLD_CITIES.filter((c) => c.countryCode === countryCode);
}

export function getRecommendedMethodForCountry(countryCode: string): ConcretePrayerMethodId {
  return COUNTRY_METHOD_MAP[countryCode.toUpperCase()] ?? 'MWL';
}

export function resolveEffectiveCalculationMethod(
  selectedMethod: PrayerCalculationMethodId,
  countryCode: string
): {
  methodId: ConcretePrayerMethodId;
  spec: PrayerCalculationMethodSpec;
  source: 'auto' | 'manual';
} {
  if (selectedMethod === 'AUTO') {
    const recommendedId = getRecommendedMethodForCountry(countryCode);
    return {
      methodId: recommendedId,
      spec: PRAYER_CALCULATION_METHODS[recommendedId],
      source: 'auto'
    };
  }
  return {
    methodId: selectedMethod,
    spec: PRAYER_CALCULATION_METHODS[selectedMethod],
    source: 'manual'
  };
}

export function getMethodLabelForLanguage(
  spec: PrayerCalculationMethodSpec,
  language: LanguageCode
): string {
  if (language === 'ur') return spec.nameUr;
  if (language === 'ar') return spec.nameAr;
  return spec.nameEn;
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = Math.PI / 180;
  const r = 6371.0;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * toRad) *
      Math.cos(lat2 * toRad) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestCity(
  latitude: number,
  longitude: number
): { city: CityCoordinate; distanceKm: number } {
  let bestCity = WORLD_CITIES[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const city of WORLD_CITIES) {
    const d = haversineDistanceKm(latitude, longitude, city.latitude, city.longitude);
    if (d < bestDist) {
      bestDist = d;
      bestCity = city;
    }
  }
  return { city: bestCity, distanceKm: bestDist };
}

export function getDeviceTimeZoneId(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function buildEtcGmtZone(longitude: number): string {
  const rawOffset = Math.round(longitude / 15);
  if (rawOffset === 0) return 'UTC';
  // Etc/GMT signs are inverted per IANA convention: UTC+4 == Etc/GMT-4
  return rawOffset > 0 ? `Etc/GMT-${rawOffset}` : `Etc/GMT+${Math.abs(rawOffset)}`;
}

export function resolveTimeZoneForCoordinates(
  latitude: number,
  longitude: number,
  countryCode?: string,
  nearestMatch?: { city: CityCoordinate; distanceKm: number }
): string {
  const normalizedCode = countryCode?.toUpperCase() || '';
  if (normalizedCode && SINGLE_TZ_BY_COUNTRY[normalizedCode]) {
    return SINGLE_TZ_BY_COUNTRY[normalizedCode];
  }

  const nearest = nearestMatch ?? findNearestCity(latitude, longitude);
  if (normalizedCode && nearest.city.countryCode === normalizedCode) {
    return nearest.city.timeZoneId;
  }

  if (nearest.distanceKm <= 600) {
    return nearest.city.timeZoneId;
  }

  return buildEtcGmtZone(longitude);
}

export function resolvedLocationFromCity(city: CityCoordinate): ResolvedLocation {
  return {
    mode: 'manual',
    manualCityId: city.id,
    cityName: city.nameEn,
    cityNameUr: city.nameUr,
    cityNameAr: city.nameAr,
    regionName: city.regionEn,
    countryCode: city.countryCode,
    countryName: city.countryEn,
    countryNameUr: city.countryUr,
    countryNameAr: city.countryAr,
    latitude: city.latitude,
    longitude: city.longitude,
    timeZoneId: city.timeZoneId,
    resolvedAtEpochMs: Date.now(),
    isApproximateMatch: false
  };
}

export function resolveLocationFromCoordinatesOffline(
  latitude: number,
  longitude: number,
  nowEpochMs: number = Date.now()
): ResolvedLocation {
  const { city, distanceKm } = findNearestCity(latitude, longitude);
  if (distanceKm <= 45) {
    return {
      mode: 'gps',
      cityName: city.nameEn,
      cityNameUr: city.nameUr,
      cityNameAr: city.nameAr,
      regionName: city.regionEn,
      countryCode: city.countryCode,
      countryName: city.countryEn,
      countryNameUr: city.countryUr,
      countryNameAr: city.countryAr,
      latitude,
      longitude,
      timeZoneId: city.timeZoneId,
      resolvedAtEpochMs: nowEpochMs,
      isApproximateMatch: false
    };
  }

  if (distanceKm <= 350) {
    return {
      mode: 'gps',
      cityName: `Near ${city.nameEn}`,
      regionName: city.regionEn,
      countryCode: city.countryCode,
      countryName: city.countryEn,
      countryNameUr: city.countryUr,
      countryNameAr: city.countryAr,
      latitude,
      longitude,
      timeZoneId: city.timeZoneId,
      resolvedAtEpochMs: nowEpochMs,
      isApproximateMatch: true
    };
  }

  const timeZoneId = buildEtcGmtZone(longitude);
  return {
    mode: 'gps',
    cityName: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    regionName: 'International Zone',
    countryCode: 'INTL',
    countryName: 'Global Coordinates',
    latitude,
    longitude,
    timeZoneId,
    resolvedAtEpochMs: nowEpochMs,
    isApproximateMatch: true
  };
}

interface BigDataCloudReverseGeocodeResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryCode?: string;
  countryName?: string;
}

/**
 * Resolves GPS coordinates to country, city, region, and local IANA timezone.
 * Uses bundled offline worldwide gazetteer for instant results and optional
 * client reverse-geocoding only when online and outside bundled metro radii.
 */
export async function resolveLocationFromGps(
  latitude: number,
  longitude: number,
  options?: { allowNetworkLookup?: boolean; timeoutMs?: number }
): Promise<ResolvedLocation> {
  const offlineResolved = resolveLocationFromCoordinatesOffline(latitude, longitude);
  const nearest = findNearestCity(latitude, longitude);

  const shouldTryNetwork =
    Boolean(options?.allowNetworkLookup) &&
    nearest.distanceKm > 5 &&
    typeof navigator !== 'undefined' &&
    navigator.onLine;

  if (!shouldTryNetwork) {
    return offlineResolved;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options?.timeoutMs ?? 2500);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      latitude
    )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return offlineResolved;

    const data = (await response.json()) as BigDataCloudReverseGeocodeResponse;
    const countryCode = (data.countryCode || offlineResolved.countryCode).toUpperCase();
    const cityName =
      data.city?.trim() ||
      data.locality?.trim() ||
      data.principalSubdivision?.trim() ||
      offlineResolved.cityName;
    const regionName = data.principalSubdivision?.trim() || offlineResolved.regionName;
    const countryName = data.countryName?.trim() || offlineResolved.countryName;
    const timeZoneId = resolveTimeZoneForCoordinates(latitude, longitude, countryCode, nearest);
    const sameCityAsNearest =
      cityName.toLowerCase() === nearest.city.nameEn.toLowerCase();
    const sameCountryAsNearest = countryCode === nearest.city.countryCode;

    return {
      mode: 'gps',
      cityName,
      cityNameUr: sameCityAsNearest ? nearest.city.nameUr : undefined,
      cityNameAr: sameCityAsNearest ? nearest.city.nameAr : undefined,
      regionName,
      countryCode,
      countryName,
      countryNameUr: sameCountryAsNearest ? nearest.city.countryUr : undefined,
      countryNameAr: sameCountryAsNearest ? nearest.city.countryAr : undefined,
      latitude,
      longitude,
      timeZoneId,
      resolvedAtEpochMs: Date.now(),
      isApproximateMatch: false
    };
  } catch {
    return offlineResolved;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function resolvedLocationToCityCoordinate(loc: ResolvedLocation): CityCoordinate {
  return {
    id: loc.manualCityId || `gps_${loc.countryCode.toLowerCase()}`,
    nameEn: loc.cityName,
    nameUr: loc.cityNameUr || loc.cityName,
    nameAr: loc.cityNameAr || loc.cityName,
    countryCode: loc.countryCode,
    countryEn: loc.countryName,
    countryUr: loc.countryNameUr || loc.countryName,
    countryAr: loc.countryNameAr || loc.countryName,
    regionEn: loc.regionName,
    latitude: loc.latitude,
    longitude: loc.longitude,
    timeZoneId: loc.timeZoneId,
    timeZoneOffsetHours: Math.round((loc.longitude / 15) * 2) / 2
  };
}
