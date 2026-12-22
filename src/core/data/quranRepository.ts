import type {
  QuranDataset,
  QuranReciterInfo,
  QuranSurahMeta,
  QuranTranslationInfo,
  QuranTranslationKey,
  QuranVerseFull
} from '../model/types';

export const TRANSLATION_CATALOG: QuranTranslationInfo[] = [
  {
    id: 'ur_maududi',
    language: 'ur',
    languageLabel: 'اردو (Urdu)',
    name: 'تفہیم القرآن (ابوالاعلی مودودی)',
    author: "Syed Abul A'la Maududi",
    source: 'Tanzil.net / AlQuran Cloud (ur.maududi)',
    license: 'Verified open distribution (Tanzil)',
    isRtl: true
  },
  {
    id: 'ur_jalandhry',
    language: 'ur',
    languageLabel: 'اردو (Urdu)',
    name: 'فتح محمد جالندھری',
    author: 'Fateh Muhammad Jalandhry',
    source: 'Tanzil.net / AlQuran Cloud (ur.jalandhry)',
    license: 'Verified open distribution (Tanzil)',
    isRtl: true
  },
  {
    id: 'en_sahih',
    language: 'en',
    languageLabel: 'English',
    name: 'Saheeh International',
    author: 'Umm Muhammad (Saheeh International)',
    source: 'Tanzil.net / AlQuran Cloud (en.sahih)',
    license: 'Verified open distribution (Tanzil)',
    isRtl: false
  },
  {
    id: 'en_yusufali',
    language: 'en',
    languageLabel: 'English',
    name: 'Abdullah Yusuf Ali',
    author: 'Abdullah Yusuf Ali',
    source: 'Tanzil.net / AlQuran Cloud (en.yusufali)',
    license: 'Public Domain / Open distribution (Tanzil)',
    isRtl: false
  },
  {
    id: 'ar_muyassar',
    language: 'ar',
    languageLabel: 'العربية (تفسير)',
    name: 'التفسير الميسر',
    author: 'King Fahd Glorious Quran Printing Complex',
    source: 'AlQuran Cloud (ar.muyassar)',
    license: 'Open educational distribution (KFGQPC / AlQuran Cloud)',
    isRtl: true
  }
];

export const RECITER_CATALOG: QuranReciterInfo[] = [
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    nameAr: 'مشاري راشد العفاسي',
    nameUr: 'مشاري راشد العفاسی',
    bitrate: '128 kbps MP3',
    source: 'Islamic Network CDN (cdn.islamic.network)',
    license: 'Open streaming via Islamic Network (requires internet)',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy'
  },
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    nameAr: 'محمود خليل الحصري',
    nameUr: 'محمود خلیل الحصری',
    bitrate: '128 kbps MP3',
    source: 'Islamic Network CDN (cdn.islamic.network)',
    license: 'Open streaming via Islamic Network (requires internet)',
    baseUrl: 'https://cdn.islamic.network/quran/audio/128/ar.husary'
  }
];

const BISMILLAH_PREFIX_1 = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';
const BISMILLAH_PREFIX_2 = 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';
export const CANONICAL_BISMILLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ';

export function splitBismillahPrefix(
  surah: number,
  ayah: number,
  arabicText: string
): { hasSeparateBismillah: boolean; verseText: string } {
  if (surah === 1 || surah === 9 || ayah !== 1) {
    return { hasSeparateBismillah: false, verseText: arabicText };
  }
  if (arabicText.startsWith(BISMILLAH_PREFIX_1)) {
    return {
      hasSeparateBismillah: true,
      verseText: arabicText.slice(BISMILLAH_PREFIX_1.length)
    };
  }
  if (arabicText.startsWith(BISMILLAH_PREFIX_2)) {
    return {
      hasSeparateBismillah: true,
      verseText: arabicText.slice(BISMILLAH_PREFIX_2.length)
    };
  }
  // DigitalKhatt IndoPak Ayah 1 in Surahs 2..114 (except 9) stores only the verse text
  // without repeating Bismillah inline, so the Bismillah header displays cleanly above.
  return { hasSeparateBismillah: true, verseText: arabicText };
}

export const TOTAL_REFERENCE_PAGES = 604;

export interface MushafPageMetadata {
  pageNumber: number;
  totalPages: number;
  juzNumbers: number[];
  surahsOnPage: QuranSurahMeta[];
  verses: QuranVerseFull[];
}

export function getVersesBySurah(verses: QuranVerseFull[], surahNumber: number): QuranVerseFull[] {
  return verses.filter((v) => v.surah === surahNumber);
}

export function getVersesByJuz(verses: QuranVerseFull[], juzNumber: number): QuranVerseFull[] {
  return verses.filter((v) => v.juz === juzNumber);
}

export function getVersesByPage(verses: QuranVerseFull[], pageNumber: number): QuranVerseFull[] {
  const clamped = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, pageNumber));
  return verses.filter((v) => v.page === clamped);
}

export function getMushafPageMetadata(
  dataset: QuranDataset,
  pageNumber: number
): MushafPageMetadata {
  const clamped = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, pageNumber));
  const verses = getVersesByPage(dataset.verses, clamped);
  const juzSet = new Set<number>();
  const surahNumSet = new Set<number>();
  for (const v of verses) {
    juzSet.add(v.juz);
    surahNumSet.add(v.surah);
  }
  const surahsOnPage = dataset.surahs.filter((s) => surahNumSet.has(s.number));
  return {
    pageNumber: clamped,
    totalPages: TOTAL_REFERENCE_PAGES,
    juzNumbers: [...juzSet],
    surahsOnPage,
    verses
  };
}

export const DEFAULT_READING_PROGRESS = {
  lastSurah: 1,
  lastAyah: 1,
  lastJuz: 1,
  lastPage: 1,
  scrollOffsetPx: 0,
  readerMode: 'mushaf_13' as const,
  hasSavedProgress: false
};

export function sanitizeReadingProgress(
  raw: unknown,
  dataset?: QuranDataset | null
): {
  lastSurah: number;
  lastAyah: number;
  lastJuz: number;
  lastPage: number;
  scrollOffsetPx: number;
  readerMode: 'mushaf_13' | 'continuous' | 'verse_by_verse';
  hasSavedProgress: boolean;
  updatedAtEpochMs?: number;
} {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_READING_PROGRESS };
  }
  const obj = raw as Record<string, unknown>;
  const rawPage = Number(obj.lastPage);
  const rawSurah = Number(obj.lastSurah);
  const rawAyah = Number(obj.lastAyah);
  const rawJuz = Number(obj.lastJuz);
  const rawOffset = Number(obj.scrollOffsetPx);

  const validMode =
    obj.readerMode === 'mushaf_13' ||
    obj.readerMode === 'continuous' ||
    obj.readerMode === 'verse_by_verse'
      ? obj.readerMode
      : 'mushaf_13';

  const hasValidPage =
    Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= TOTAL_REFERENCE_PAGES;
  const hasValidSurah = Number.isInteger(rawSurah) && rawSurah >= 1 && rawSurah <= 114;
  const hasValidAyah = Number.isInteger(rawAyah) && rawAyah >= 1;

  if (!hasValidSurah && !hasValidPage) {
    return { ...DEFAULT_READING_PROGRESS };
  }

  let resolvedPage = hasValidPage ? rawPage : 1;
  let resolvedSurah = hasValidSurah ? rawSurah : 1;
  let resolvedAyah = hasValidAyah ? rawAyah : 1;
  let resolvedJuz = Number.isInteger(rawJuz) && rawJuz >= 1 && rawJuz <= 30 ? rawJuz : 1;

  if (dataset) {
    const exactVerse = dataset.verses.find(
      (v) => v.surah === resolvedSurah && v.ayah === resolvedAyah
    );
    if (exactVerse) {
      if (!hasValidPage) resolvedPage = exactVerse.page;
      resolvedJuz = exactVerse.juz;
    } else if (hasValidPage) {
      const pageFirst = getVersesByPage(dataset.verses, resolvedPage)[0];
      if (pageFirst) {
        resolvedSurah = pageFirst.surah;
        resolvedAyah = pageFirst.ayah;
        resolvedJuz = pageFirst.juz;
      } else {
        return { ...DEFAULT_READING_PROGRESS };
      }
    } else {
      return { ...DEFAULT_READING_PROGRESS };
    }
  }

  const scrollOffsetPx =
    Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.round(rawOffset) : 0;

  return {
    lastSurah: resolvedSurah,
    lastAyah: resolvedAyah,
    lastJuz: resolvedJuz,
    lastPage: resolvedPage,
    scrollOffsetPx,
    readerMode: validMode,
    hasSavedProgress: obj.hasSavedProgress !== false,
    updatedAtEpochMs:
      typeof obj.updatedAtEpochMs === 'number' ? obj.updatedAtEpochMs : undefined
  };
}

function normalizeLatinSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/[-'\s]+/g, '');
}

export function normalizeArabicSearch(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D4-\u08FF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export function searchSurahs(surahs: QuranSurahMeta[], query: string): QuranSurahMeta[] {
  const trimmed = query.trim();
  if (!trimmed) return surahs;
  const lower = trimmed.toLowerCase();
  const normLatin = normalizeLatinSearch(trimmed);
  const normArabic = normalizeArabicSearch(trimmed);
  const numeric = Number(trimmed);
  return surahs.filter(
    (s) =>
      (Number.isInteger(numeric) && numeric > 0 && s.number === numeric) ||
      s.englishName.toLowerCase().includes(lower) ||
      normalizeLatinSearch(s.englishName).includes(normLatin) ||
      s.englishNameTranslation.toLowerCase().includes(lower) ||
      s.nameArabic.includes(trimmed) ||
      normalizeArabicSearch(s.nameArabic).includes(normArabic)
  );
}

export function searchVerses(
  verses: QuranVerseFull[],
  query: string,
  translationKey: QuranTranslationKey = 'ur_maududi',
  limit = 60
): QuranVerseFull[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  // Support exact Surah:Ayah lookup e.g. "2:255"
  const colonMatch = /^(\d{1,3})\s*:\s*(\d{1,3})$/.exec(trimmed);
  if (colonMatch) {
    const surahNum = Number(colonMatch[1]);
    const ayahNum = Number(colonMatch[2]);
    return verses.filter((v) => v.surah === surahNum && v.ayah === ayahNum);
  }

  const lower = trimmed.toLowerCase();
  const normArabic = normalizeArabicSearch(trimmed);
  const results: QuranVerseFull[] = [];
  for (const verse of verses) {
    const activeTrans = verse[translationKey] || '';
    if (
      verse.ar.includes(trimmed) ||
      (normArabic.length >= 2 && normalizeArabicSearch(verse.ar).includes(normArabic)) ||
      verse.tr.toLowerCase().includes(lower) ||
      activeTrans.toLowerCase().includes(lower) ||
      verse.en_sahih.toLowerCase().includes(lower) ||
      verse.ur_maududi.includes(trimmed) ||
      verse.ur_jalandhry.includes(trimmed) ||
      verse.ar_muyassar.includes(trimmed)
    ) {
      results.push(verse);
      if (results.length >= limit) break;
    }
  }
  return results;
}

let inMemoryDataset: QuranDataset | null = null;
const IDB_NAME = 'noor_ai_offline_db';
const IDB_STORE = 'datasets';
const IDB_KEY = 'quran_complete_indopak_v2';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

async function readCachedDataset(): Promise<QuranDataset | null> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const getReq = store.get(IDB_KEY);
      getReq.onsuccess = () => resolve((getReq.result as QuranDataset) || null);
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeCachedDataset(dataset: QuranDataset): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(dataset, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IndexedDB quota/private browsing issues
  }
}

export async function loadCompleteQuranDataset(): Promise<QuranDataset> {
  if (inMemoryDataset) return inMemoryDataset;

  const cached = await readCachedDataset();
  if (
    cached &&
    cached.surahs?.length === 114 &&
    cached.verses?.length === 6236 &&
    cached.metadata?.arabicEdition?.id === 'qul-digitalkhatt-indopak'
  ) {
    inMemoryDataset = cached;
    return cached;
  }

  const response = await fetch('/data/quran_complete.json');
  if (!response.ok) {
    throw new Error(`Unable to load bundled Quran dataset (HTTP ${response.status}).`);
  }
  const parsed = (await response.json()) as QuranDataset;
  if (!parsed || parsed.surahs.length !== 114 || parsed.verses.length !== 6236) {
    throw new Error('Bundled Quran dataset failed structural verification.');
  }

  inMemoryDataset = parsed;
  void writeCachedDataset(parsed);
  return parsed;
}
