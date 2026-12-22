export type LanguageCode = 'en' | 'ur' | 'ar';

export type ThemeMode = 'light' | 'dark';

export type TextScale = 'standard' | 'large' | 'elderly';

export type NavSection = 'dashboard' | 'quran' | 'modules' | 'accessibility' | 'architecture';

export type ContentSourceType =
  | 'QURAN_PRIMARY'
  | 'HADITH_VERIFIED'
  | 'SCHOLARLY_NOTE'
  | 'AI_EDUCATIONAL_GUIDANCE';

export type ModuleAvailability = 'FOUNDATION_READY' | 'SCHEDULED_NEXT';

export interface QuranVerse {
  surahNumber: number;
  ayahNumber: number;
  arabicUthmani: string;
  transliteration: string;
  translationEn: string;
  translationUr: string;
  sourceCitation: string;
  sourceType: ContentSourceType;
}

export type PrayerCalculationMethodId =
  | 'AUTO'
  | 'UAE'
  | 'UMM_AL_QURA'
  | 'GULF'
  | 'KARACHI'
  | 'MWL'
  | 'ISNA'
  | 'EGYPT'
  | 'TURKEY'
  | 'SINGAPORE';

export type ConcretePrayerMethodId = Exclude<PrayerCalculationMethodId, 'AUTO'>;

export type AsrJuristicSchool = 'standard' | 'hanafi';

export type LocationSourceMode = 'gps' | 'manual';

export type LocationPermissionStatus =
  | 'unknown'
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'preview_blocked'
  | 'unavailable';

export interface PrayerCalculationMethodSpec {
  id: ConcretePrayerMethodId;
  nameEn: string;
  nameUr: string;
  nameAr: string;
  fajrAngle: number;
  ishaAngle: number | null;
  ishaIntervalMinutes: number | null;
  adjustmentsMinutes?: {
    sunrise?: number;
    dhuhr?: number;
    asr?: number;
    maghrib?: number;
  };
  authorityNoteEn: string;
}

export interface CityCoordinate {
  id: string;
  nameEn: string;
  nameUr: string;
  nameAr: string;
  countryCode: string;
  countryEn: string;
  countryUr: string;
  countryAr: string;
  regionEn: string;
  latitude: number;
  longitude: number;
  timeZoneId: string;
  timeZoneOffsetHours: number;
}

export interface ResolvedLocation {
  mode: LocationSourceMode;
  manualCityId?: string;
  cityName: string;
  cityNameUr?: string;
  cityNameAr?: string;
  regionName: string;
  countryCode: string;
  countryName: string;
  countryNameUr?: string;
  countryNameAr?: string;
  latitude: number;
  longitude: number;
  timeZoneId: string;
  resolvedAtEpochMs: number;
  isApproximateMatch?: boolean;
}

export type PrayerNameKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTimesSnapshot {
  city: CityCoordinate;
  locationLabel: string;
  timeZoneId: string;
  utcOffsetHours: number;
  isDstActive: boolean;
  localDateIso: string;
  localTimeFormatted: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayerKey?: PrayerNameKey;
  nextPrayerTime?: string;
  qiblaBearingDegrees: number;
  calculationMethodId: ConcretePrayerMethodId;
  calculationMethodLabel: string;
  calculationMethodSource: 'auto' | 'manual';
  asrSchool: AsrJuristicSchool;
}

export interface HijriDateDisplay {
  day: number;
  monthIndex: number;
  monthEn: string;
  monthAr: string;
  year: number;
}

export interface ModuleDescriptor {
  sequenceOrder: number;
  id: string;
  titleEn: string;
  titleUr: string;
  titleAr: string;
  summaryEn: string;
  summaryUr: string;
  summaryAr: string;
  offlineCapable: boolean;
  availability: ModuleAvailability;
  phaseLabel: string;
}

export interface TasbeehPreset {
  id: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningUr: string;
  meaningAr: string;
  defaultTarget: number;
}

export interface QuranSurahMeta {
  number: number;
  nameArabic: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  juzStart: number;
  juzEnd: number;
  pageStart: number;
}

export interface QuranJuzMeta {
  juz: number;
  startSurah: number;
  startAyah: number;
  startSurahNameEn: string;
  startSurahNameAr: string;
  endSurah: number;
  endAyah: number;
  verseCount: number;
}

export interface QuranVerseFull {
  id: number;
  surah: number;
  ayah: number;
  juz: number;
  page: number;
  ruku: number;
  sajda: boolean;
  ar: string;
  ar_indopak?: string;
  ar_uthmani?: string;
  tr: string;
  en_sahih: string;
  en_yusufali: string;
  ur_maududi: string;
  ur_jalandhry: string;
  ar_muyassar: string;
}

export type QuranTranslationLanguage = 'ur' | 'en' | 'ar';

export type QuranTranslationKey =
  | 'ur_maududi'
  | 'ur_jalandhry'
  | 'en_sahih'
  | 'en_yusufali'
  | 'ar_muyassar';

export type QuranReciterId = 'ar.alafasy' | 'ar.husary';

export interface QuranTranslationInfo {
  id: QuranTranslationKey;
  language: QuranTranslationLanguage;
  languageLabel: string;
  name: string;
  author: string;
  source: string;
  license: string;
  isRtl: boolean;
}

export interface QuranReciterInfo {
  id: QuranReciterId;
  name: string;
  nameAr: string;
  nameUr: string;
  bitrate: string;
  source: string;
  license: string;
  baseUrl: string;
}

export interface QuranDatasetMetadata {
  sourceProvider: string;
  arabicEdition: {
    id: string;
    name: string;
    fontName?: string;
    fontLicense?: string;
    textSource?: string;
    license: string;
  };
  transliterationEdition: {
    id: string;
    name: string;
    license: string;
  };
  translations: Array<{
    id: string;
    apiId: string;
    language: string;
    name: string;
    author: string;
    source: string;
    license: string;
  }>;
  audioReciters: QuranReciterInfo[];
  totalSurahs: number;
  totalJuz: number;
  totalVerses: number;
}

export interface QuranDataset {
  metadata: QuranDatasetMetadata;
  surahs: QuranSurahMeta[];
  juzList: QuranJuzMeta[];
  verses: QuranVerseFull[];
}

export interface QuranBookmark {
  surah: number;
  ayah: number;
  surahNameEn: string;
  surahNameAr: string;
  savedAtEpochMs: number;
}

export interface QuranReadingProgress {
  lastSurah: number;
  lastAyah: number;
  lastJuz: number;
  lastPage: number;
  scrollOffsetPx: number;
  readerMode?: 'mushaf_13' | 'continuous' | 'verse_by_verse';
  hasSavedProgress?: boolean;
  updatedAtEpochMs?: number;
}
