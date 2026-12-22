import type {
  AsrJuristicSchool,
  CityCoordinate,
  HijriDateDisplay,
  LanguageCode,
  PrayerCalculationMethodId,
  PrayerNameKey,
  PrayerTimesSnapshot,
  ResolvedLocation
} from '../model/types';
import {
  getMethodLabelForLanguage,
  resolveEffectiveCalculationMethod,
  resolvedLocationToCityCoordinate
} from './worldwideLocation.ts';

const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export interface ZonedDateInfo {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  localDateIso: string;
  localTimeFormatted: string;
  utcOffsetHours: number;
  isDstActive: boolean;
}

export interface ComputePrayerTimesOptions {
  methodId?: PrayerCalculationMethodId;
  asrSchool?: AsrJuristicSchool;
  language?: LanguageCode;
}

export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const phi1 = latitude * DEG_TO_RAD;
  const phi2 = KAABA_LAT * DEG_TO_RAD;
  const deltaLambda = (KAABA_LON - longitude) * DEG_TO_RAD;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  const bearing = Math.atan2(y, x) * RAD_TO_DEG;
  return (bearing + 360) % 360;
}

function getOffsetMinutesForZone(date: Date, timeZoneId: string): number | null {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZoneId,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    });
    const parts = formatter.formatToParts(date);
    const getNum = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value ?? '0');

    const y = getNum('year');
    const m = getNum('month');
    const d = getNum('day');
    const hh = getNum('hour') % 24;
    const mm = getNum('minute');
    const ss = getNum('second');

    const localAsUtc = Date.UTC(y, m - 1, d, hh, mm, ss);
    const utcSecondsAligned = Math.floor(date.getTime() / 1000) * 1000;
    return Math.round((localAsUtc - utcSecondsAligned) / 60000);
  } catch {
    return null;
  }
}

export function getZonedDateInfo(
  date: Date,
  timeZoneId?: string,
  fallbackOffsetHours: number = 0
): ZonedDateInfo {
  const resolvedZone = timeZoneId || 'UTC';
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: resolvedZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    });
    const parts = formatter.formatToParts(date);
    const getNum = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value ?? '0');

    const year = getNum('year');
    const month = getNum('month');
    const day = getNum('day');
    const hour = getNum('hour') % 24;
    const minute = getNum('minute');

    const offsetMinutes = getOffsetMinutesForZone(date, resolvedZone) ?? Math.round(fallbackOffsetHours * 60);
    const janOffset = getOffsetMinutesForZone(new Date(Date.UTC(year, 0, 1, 12, 0, 0)), resolvedZone);
    const julOffset = getOffsetMinutesForZone(new Date(Date.UTC(year, 6, 1, 12, 0, 0)), resolvedZone);
    const isDstActive =
      janOffset !== null &&
      julOffset !== null &&
      janOffset !== julOffset &&
      offsetMinutes === Math.max(janOffset, julOffset);

    return {
      year,
      month,
      day,
      hour,
      minute,
      localDateIso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      localTimeFormatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      utcOffsetHours: offsetMinutes / 60,
      isDstActive
    };
  } catch {
    const shifted = new Date(date.getTime() + fallbackOffsetHours * 3600 * 1000);
    const year = shifted.getUTCFullYear();
    const month = shifted.getUTCMonth() + 1;
    const day = shifted.getUTCDate();
    const hour = shifted.getUTCHours();
    const minute = shifted.getUTCMinutes();
    return {
      year,
      month,
      day,
      hour,
      minute,
      localDateIso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      localTimeFormatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      utcOffsetHours: fallbackOffsetHours,
      isDstActive: false
    };
  }
}

function isResolvedLocation(
  input: CityCoordinate | ResolvedLocation
): input is ResolvedLocation {
  return 'cityName' in input;
}

export function computePrayerTimes(
  location: CityCoordinate | ResolvedLocation,
  date: Date = new Date(),
  options?: ComputePrayerTimesOptions
): PrayerTimesSnapshot {
  const city: CityCoordinate = isResolvedLocation(location)
    ? resolvedLocationToCityCoordinate(location)
    : location;

  const zoned = getZonedDateInfo(date, city.timeZoneId, city.timeZoneOffsetHours);
  const methodChoice = options?.methodId ?? 'AUTO';
  const asrSchool: AsrJuristicSchool = options?.asrSchool ?? 'standard';
  const language: LanguageCode = options?.language ?? 'en';
  const resolvedMethod = resolveEffectiveCalculationMethod(methodChoice, city.countryCode || 'INTL');
  const spec = resolvedMethod.spec;

  // Use local calendar date in the location's IANA time zone (fixes midnight boundary & DST).
  const jd = julianDay(zoned.year, zoned.month, zoned.day) - city.longitude / (15.0 * 24.0);
  const d = jd - 2451545.0;

  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(
    q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD)
  );
  const e = 23.439 - 0.00000036 * d;

  const ra =
    (Math.atan2(
      Math.cos(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD),
      Math.cos(l * DEG_TO_RAD)
    ) *
      RAD_TO_DEG) /
    15.0;
  const eqTime = q / 15.0 - fixHour(ra);
  const decl = Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD)) * RAD_TO_DEG;

  const dhuhrRaw = 12.0 + zoned.utcOffsetHours - city.longitude / 15.0 - eqTime;

  const sunriseOffset = sunAngleTimeOffsetOrClamp(0.833, city.latitude, decl, 11.5);
  const nightDurationHours = Math.max(1.0, 24.0 - 2.0 * sunriseOffset);

  const fajrOffset = twilightOffsetWithHighLatFallback(
    spec.fajrAngle,
    city.latitude,
    decl,
    sunriseOffset,
    nightDurationHours
  );

  const adj = spec.adjustmentsMinutes ?? {};
  const sunriseRaw = dhuhrRaw - sunriseOffset + (adj.sunrise ?? 0) / 60.0;
  const dhuhrAdj = dhuhrRaw + (adj.dhuhr ?? 0) / 60.0;
  const asrShadowFactor = asrSchool === 'hanafi' ? 2.0 : 1.0;
  const asrOffset = asrTimeOffset(asrShadowFactor, city.latitude, decl);
  const asrRaw = dhuhrRaw + asrOffset + (adj.asr ?? 0) / 60.0;
  const maghribRaw = dhuhrRaw + sunriseOffset + (adj.maghrib ?? 0) / 60.0;

  const fajrRaw = dhuhrRaw - fajrOffset;
  let ishaRaw: number;
  if (spec.ishaIntervalMinutes !== null) {
    ishaRaw = maghribRaw + spec.ishaIntervalMinutes / 60.0;
  } else {
    const ishaOffset = twilightOffsetWithHighLatFallback(
      spec.ishaAngle ?? 17.0,
      city.latitude,
      decl,
      sunriseOffset,
      nightDurationHours
    );
    ishaRaw = dhuhrRaw + ishaOffset;
  }

  const fajr = formatHours(fajrRaw);
  const sunrise = formatHours(sunriseRaw);
  const dhuhr = formatHours(dhuhrAdj);
  const asr = formatHours(asrRaw);
  const maghrib = formatHours(maghribRaw);
  const isha = formatHours(ishaRaw);

  const ordered: Array<{ key: PrayerNameKey; time: string }> = [
    { key: 'fajr', time: fajr },
    { key: 'sunrise', time: sunrise },
    { key: 'dhuhr', time: dhuhr },
    { key: 'asr', time: asr },
    { key: 'maghrib', time: maghrib },
    { key: 'isha', time: isha }
  ];
  const next = ordered.find((item) => item.time > zoned.localTimeFormatted) ?? ordered[0];

  const bearing = Math.round(calculateQiblaBearing(city.latitude, city.longitude) * 10) / 10;

  const locationLabel = city.regionEn && city.regionEn !== city.nameEn
    ? `${city.nameEn}, ${city.regionEn}, ${city.countryEn}`
    : `${city.nameEn}, ${city.countryEn}`;

  return {
    city,
    locationLabel,
    timeZoneId: city.timeZoneId || 'UTC',
    utcOffsetHours: zoned.utcOffsetHours,
    isDstActive: zoned.isDstActive,
    localDateIso: zoned.localDateIso,
    localTimeFormatted: zoned.localTimeFormatted,
    fajr,
    sunrise,
    dhuhr,
    asr,
    maghrib,
    isha,
    nextPrayerKey: next.key,
    nextPrayerTime: next.time,
    qiblaBearingDegrees: bearing,
    calculationMethodId: resolvedMethod.methodId,
    calculationMethodLabel: getMethodLabelForLanguage(spec, language),
    calculationMethodSource: resolvedMethod.source,
    asrSchool
  };
}

const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah'
];

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة'
];

/**
 * Offline Kuwaiti/Tabular Hijri calendar conversion using location's local calendar date.
 */
export function getApproximateHijriDate(
  date: Date = new Date(),
  timeZoneId?: string
): HijriDateDisplay {
  const zoned = timeZoneId
    ? getZonedDateInfo(date, timeZoneId, 0)
    : {
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear()
      };
  const day = zoned.day;
  let m = zoned.month;
  let y = zoned.year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (y < 1583) b = 0;

  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524;
  const iyear = 10631 / 30;
  const epochastro = 1948084;
  const shift1 = 8.01 / 60;

  let z = jd - epochastro;
  const cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const iy = 30 * cyc + j;
  z = z - Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (im === 13) im = 12;
  const id = Math.floor(z - Math.floor(29.5001 * im - 29));

  const monthIdx = Math.max(0, Math.min(11, im - 1));
  return {
    day: id,
    monthIndex: monthIdx,
    monthEn: HIJRI_MONTHS_EN[monthIdx],
    monthAr: HIJRI_MONTHS_AR[monthIdx],
    year: iy
  };
}

function rawSunAngleCos(angleDeg: number, latitude: number, decl: number): number {
  const latRad = latitude * DEG_TO_RAD;
  const declRad = decl * DEG_TO_RAD;
  const numerator = -Math.sin(angleDeg * DEG_TO_RAD) - Math.sin(latRad) * Math.sin(declRad);
  const denominator = Math.cos(latRad) * Math.cos(declRad);
  return numerator / denominator;
}

function sunAngleTimeOffsetOrClamp(
  angleDeg: number,
  latitude: number,
  decl: number,
  fallbackHours: number
): number {
  const cosVal = rawSunAngleCos(angleDeg, latitude, decl);
  if (Number.isNaN(cosVal) || cosVal < -1 || cosVal > 1) {
    return fallbackHours;
  }
  return (Math.acos(cosVal) * RAD_TO_DEG) / 15.0;
}

function twilightOffsetWithHighLatFallback(
  angleDeg: number,
  latitude: number,
  decl: number,
  sunriseOffset: number,
  nightDurationHours: number
): number {
  const cosVal = rawSunAngleCos(angleDeg, latitude, decl);
  if (!Number.isNaN(cosVal) && cosVal >= -1 && cosVal <= 1) {
    return (Math.acos(cosVal) * RAD_TO_DEG) / 15.0;
  }
  // Angle-based high-latitude fallback preserves chronological ordering in summer twilight
  return sunriseOffset + (angleDeg / 60.0) * nightDurationHours;
}

function asrTimeOffset(shadowFactor: number, latitude: number, decl: number): number {
  const angle =
    -Math.atan(1.0 / (shadowFactor + Math.tan(Math.abs(latitude - decl) * DEG_TO_RAD))) *
    RAD_TO_DEG;
  return sunAngleTimeOffsetOrClamp(angle, latitude, decl, 3.0);
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function fixAngle(angle: number): number {
  const a = angle % 360;
  return a < 0 ? a + 360 : a;
}

function fixHour(hour: number): number {
  const h = hour % 24;
  return h < 0 ? h + 24 : h;
}

function formatHours(rawHours: number): string {
  const normalized = fixHour(rawHours);
  const totalMinutes = Math.round(normalized * 60) % (24 * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
