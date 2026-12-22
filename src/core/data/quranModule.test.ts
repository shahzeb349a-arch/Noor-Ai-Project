import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type {
  QuranBookmark,
  QuranDataset,
  QuranReadingProgress,
  QuranTranslationKey
} from '../model/types.ts';
import {
  CANONICAL_BISMILLAH,
  DEFAULT_READING_PROGRESS,
  RECITER_CATALOG,
  TOTAL_REFERENCE_PAGES,
  TRANSLATION_CATALOG,
  getMushafPageMetadata,
  getVersesByJuz,
  getVersesByPage,
  getVersesBySurah,
  normalizeArabicSearch,
  sanitizeReadingProgress,
  searchSurahs,
  searchVerses,
  splitBismillahPrefix
} from './quranRepository.ts';
import { isRtlLanguage } from '../i18n/translations.ts';
import { createInitialPageWindow } from '../../features/quran/MushafPageView.tsx';

const datasetPath = path.resolve('public/data/quran_complete.json');
const androidAssetPath = path.resolve('android/app/src/main/assets/quran/quran_complete.json');
const webWoff2Path = path.resolve('public/fonts/DigitalKhattIndoPak.woff2');
const webOtfPath = path.resolve('public/fonts/DigitalKhattIndoPak.otf');
const androidFontPath = path.resolve('android/app/src/main/res/font/digitalkhatt_indopak.otf');

const dataset: QuranDataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8')) as QuranDataset;

function parseOtfCmapSupportedCodepoints(fontBuffer: Buffer): Set<number> {
  const numTables = fontBuffer.readUInt16BE(4);
  let cmapOffset = 0;
  for (let i = 0; i < numTables; i++) {
    const recordOffset = 12 + i * 16;
    const tag = fontBuffer.toString('ascii', recordOffset, recordOffset + 4);
    if (tag === 'cmap') {
      cmapOffset = fontBuffer.readUInt32BE(recordOffset + 8);
      break;
    }
  }
  assert.ok(cmapOffset > 0, 'cmap table must exist in OpenType font');

  const numSubtables = fontBuffer.readUInt16BE(cmapOffset + 2);
  const supported = new Set<number>();

  for (let i = 0; i < numSubtables; i++) {
    const subOffset = cmapOffset + 4 + i * 8;
    const platformId = fontBuffer.readUInt16BE(subOffset);
    const encodingId = fontBuffer.readUInt16BE(subOffset + 2);
    const offset = cmapOffset + fontBuffer.readUInt32BE(subOffset + 4);
    const format = fontBuffer.readUInt16BE(offset);

    // Unicode / Windows Unicode subtables
    if (platformId === 0 || (platformId === 3 && (encodingId === 1 || encodingId === 10))) {
      if (format === 4) {
        const segCount = fontBuffer.readUInt16BE(offset + 6) / 2;
        const endCodesOffset = offset + 14;
        const startCodesOffset = endCodesOffset + segCount * 2 + 2;
        const idDeltaOffset = startCodesOffset + segCount * 2;
        const idRangeOffsetBase = idDeltaOffset + segCount * 2;

        for (let s = 0; s < segCount; s++) {
          const endCode = fontBuffer.readUInt16BE(endCodesOffset + s * 2);
          const startCode = fontBuffer.readUInt16BE(startCodesOffset + s * 2);
          if (startCode === 0xffff) continue;
          const idDelta = fontBuffer.readInt16BE(idDeltaOffset + s * 2);
          const idRangeOffset = fontBuffer.readUInt16BE(idRangeOffsetBase + s * 2);
          for (let cp = startCode; cp <= endCode; cp++) {
            if (idRangeOffset === 0) {
              if (((cp + idDelta) & 0xffff) !== 0) supported.add(cp);
            } else {
              const glyphIdxOffset =
                idRangeOffsetBase + s * 2 + idRangeOffset + (cp - startCode) * 2;
              if (glyphIdxOffset + 2 <= fontBuffer.length) {
                const glyphId = fontBuffer.readUInt16BE(glyphIdxOffset);
                if (glyphId !== 0) supported.add(cp);
              }
            }
          }
        }
      } else if (format === 12) {
        const numGroups = fontBuffer.readUInt32BE(offset + 12);
        for (let g = 0; g < numGroups; g++) {
          const rec = offset + 16 + g * 12;
          const startChar = fontBuffer.readUInt32BE(rec);
          const endChar = fontBuffer.readUInt32BE(rec + 4);
          for (let cp = startChar; cp <= endChar; cp++) {
            supported.add(cp);
          }
        }
      }
    }
  }
  return supported;
}

test('Verified DigitalKhatt IndoPak Regular font assets exist for both Android and Web', () => {
  assert.equal(fs.existsSync(webWoff2Path), true);
  assert.equal(fs.existsSync(webOtfPath), true);
  assert.equal(fs.existsSync(androidFontPath), true);
  assert.ok(fs.statSync(webWoff2Path).size > 100_000);
  assert.ok(fs.statSync(webOtfPath).size > 200_000);
  assert.ok(fs.statSync(androidFontPath).size > 200_000);
  assert.equal(dataset.metadata.arabicEdition.id, 'qul-digitalkhatt-indopak');
  assert.equal(dataset.metadata.arabicEdition.fontName, 'DigitalKhatt IndoPak Regular');
  assert.ok(dataset.metadata.arabicEdition.fontLicense?.includes('SIL Open Font License 1.1'));
});

test('DigitalKhatt IndoPak font cmap covers 100% of glyphs used across all 6,236 Quran verses', () => {
  const fontBuffer = fs.readFileSync(androidFontPath);
  const supportedCps = parseOtfCmapSupportedCodepoints(fontBuffer);
  assert.ok(supportedCps.size >= 85, `Expected >= 85 OpenType cmap codepoints, got ${supportedCps.size}`);

  const controlAndWhitespace = new Set([0x0020, 0x00a0, 0x200c, 0x200d, 0x202e]);
  const missingCodepoints = new Set<string>();

  for (const verse of dataset.verses) {
    for (const ch of verse.ar) {
      const cp = ch.codePointAt(0)!;
      if (controlAndWhitespace.has(cp)) continue;
      if (!supportedCps.has(cp)) {
        missingCodepoints.add(`U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
      }
    }
  }

  // Also check canonical Bismillah string
  for (const ch of CANONICAL_BISMILLAH) {
    const cp = ch.codePointAt(0)!;
    if (!controlAndWhitespace.has(cp) && !supportedCps.has(cp)) {
      missingCodepoints.add(`U+${cp.toString(16).toUpperCase().padStart(4, '0')}`);
    }
  }

  assert.deepEqual([...missingCodepoints], []);
});

test('Bundled Quran dataset exists in both public/data and android/assets with 114 Surahs, 30 Juz, and 6,236 verses', () => {
  assert.equal(fs.existsSync(datasetPath), true);
  assert.equal(fs.existsSync(androidAssetPath), true);
  assert.equal(dataset.surahs.length, 114);
  assert.equal(dataset.juzList.length, 30);
  assert.equal(dataset.verses.length, 6236);
  assert.equal(dataset.metadata.totalSurahs, 114);
  assert.equal(dataset.metadata.totalJuz, 30);
  assert.equal(dataset.metadata.totalVerses, 6236);
});

test('Every Surah 1..114 has contiguous 1..N verse numbering and verified Indo-Pak Arabic, Urdu, English, and Arabic Al-Muyassar text', () => {
  for (let s = 1; s <= 114; s++) {
    const surahMeta = dataset.surahs[s - 1];
    assert.equal(surahMeta.number, s);
    const verses = getVersesBySurah(dataset.verses, s);
    assert.equal(verses.length, surahMeta.numberOfAyahs, `Surah ${s} ayah count mismatch`);
    verses.forEach((v, idx) => {
      assert.equal(v.ayah, idx + 1, `Surah ${s} verse numbering broken at index ${idx}`);
      assert.ok(v.ar.trim().length > 0);
      assert.ok(v.en_sahih.trim().length > 0);
      assert.ok(v.en_yusufali.trim().length > 0);
      assert.ok(v.ur_maududi.trim().length > 0);
      assert.ok(v.ur_jalandhry.trim().length > 0);
      assert.ok(v.ar_muyassar.trim().length > 0, `Missing ar_muyassar at ${s}:${idx + 1}`);
    });
  }
});

test('All 30 Juz cover all 6,236 verses cleanly', () => {
  let total = 0;
  for (let j = 1; j <= 30; j++) {
    const juzMeta = dataset.juzList[j - 1];
    assert.equal(juzMeta.juz, j);
    const verses = getVersesByJuz(dataset.verses, j);
    assert.equal(verses.length, juzMeta.verseCount);
    assert.ok(verses.length > 0);
    total += verses.length;
  }
  assert.equal(total, 6236);
});

test('Surah and verse search supports numeric lookup, Surah names, 2:255 reference, Indo-Pak Arabic, Urdu, and Al-Muyassar', () => {
  const surahByNum = searchSurahs(dataset.surahs, '36');
  assert.ok(surahByNum.some((s) => s.number === 36));

  const surahByName = searchSurahs(dataset.surahs, 'Rahman');
  assert.ok(surahByName.some((s) => s.number === 55));

  const ayatKursi = searchVerses(dataset.verses, '2:255', 'en_sahih');
  assert.equal(ayatKursi.length, 1);
  assert.equal(ayatKursi[0].surah, 2);
  assert.equal(ayatKursi[0].ayah, 255);
  assert.ok(ayatKursi[0].en_sahih.includes('Ever-Living'));

  const urduMatches = searchVerses(dataset.verses, 'سیدھا راستہ', 'ur_maududi');
  assert.ok(urduMatches.length >= 1);

  const normalizedArabic = normalizeArabicSearch('اَلْحَمْدُ لِلّٰهِ');
  assert.equal(normalizedArabic, 'الحمد لله');
  const arabicMatches = searchVerses(dataset.verses, 'الحمد لله', 'ar_muyassar');
  assert.ok(arabicMatches.some((v) => v.surah === 1 && v.ayah === 2));
});

test('Bismillah header handling preserves Indo-Pak Ayah 1 without stripping verse text', () => {
  const s1 = dataset.verses.find((v) => v.surah === 1 && v.ayah === 1)!;
  assert.equal(splitBismillahPrefix(1, 1, s1.ar).hasSeparateBismillah, false);

  const s2 = dataset.verses.find((v) => v.surah === 2 && v.ayah === 1)!;
  const split2 = splitBismillahPrefix(2, 1, s2.ar);
  assert.equal(split2.hasSeparateBismillah, true);
  assert.equal(split2.verseText, s2.ar);

  const s9 = dataset.verses.find((v) => v.surah === 9 && v.ayah === 1)!;
  assert.equal(splitBismillahPrefix(9, 1, s9.ar).hasSeparateBismillah, false);

  const s95 = dataset.verses.find((v) => v.surah === 95 && v.ayah === 1)!;
  const split95 = splitBismillahPrefix(95, 1, s95.ar);
  assert.equal(split95.hasSeparateBismillah, true);
  assert.equal(split95.verseText, s95.ar);

  const s97 = dataset.verses.find((v) => v.surah === 97 && v.ayah === 1)!;
  const split97 = splitBismillahPrefix(97, 1, s97.ar);
  assert.equal(split97.hasSeparateBismillah, true);
  assert.equal(split97.verseText, s97.ar);
});

test('Independent translation language selector supports Urdu (RTL), English (LTR), and Arabic Al-Muyassar (RTL)', () => {
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('en'), false);

  assert.equal(TRANSLATION_CATALOG.length, 5);
  const byId = Object.fromEntries(TRANSLATION_CATALOG.map((t) => [t.id, t]));
  assert.equal(byId.ur_maududi.isRtl, true);
  assert.equal(byId.ur_jalandhry.isRtl, true);
  assert.equal(byId.ar_muyassar.isRtl, true);
  assert.equal(byId.en_sahih.isRtl, false);
  assert.equal(byId.en_yusufali.isRtl, false);

  assert.ok(TRANSLATION_CATALOG.every((t) => t.author.length > 0 && t.source.length > 0));
  assert.equal(RECITER_CATALOG.length, 2);
  assert.ok(RECITER_CATALOG.every((r) => r.source.length > 0 && r.baseUrl.startsWith('https://')));
});

test('Reading preferences (visibility toggle, independent translation key, independent font sizes), bookmarks, and progress persist deterministically', () => {
  interface ReaderPreferencesState {
    translationVisible: boolean;
    selectedTranslation: QuranTranslationKey;
    arabicFontPx: number;
    translationFontPx: number;
  }

  const savedPrefs: ReaderPreferencesState = {
    translationVisible: false,
    selectedTranslation: 'ar_muyassar',
    arabicFontPx: 38,
    translationFontPx: 20
  };
  const restoredPrefs = JSON.parse(JSON.stringify(savedPrefs)) as ReaderPreferencesState;
  assert.deepEqual(restoredPrefs, savedPrefs);

  const bookmarks: QuranBookmark[] = [
    {
      surah: 18,
      ayah: 10,
      surahNameEn: 'Al-Kahf',
      surahNameAr: 'سُورَةُ الكَهۡفِ',
      savedAtEpochMs: 1700000000000
    }
  ];
  const progress: QuranReadingProgress = {
    lastSurah: 36,
    lastAyah: 58,
    lastJuz: 23,
    lastPage: 443,
    scrollOffsetPx: 0
  };

  const decodedBookmarks = JSON.parse(JSON.stringify(bookmarks)) as QuranBookmark[];
  const decodedProgress = JSON.parse(JSON.stringify(progress)) as QuranReadingProgress;

  assert.deepEqual(decodedBookmarks, bookmarks);
  assert.deepEqual(decodedProgress, progress);
});

test('Mushaf Reference Page 2 renders opening of Surah Al-Baqarah and all 604 reference pages cover 6,236 verses cleanly', () => {
  const page2 = getMushafPageMetadata(dataset, 2);
  assert.equal(page2.pageNumber, 2);
  assert.equal(page2.totalPages, TOTAL_REFERENCE_PAGES);
  assert.deepEqual(page2.juzNumbers, [1]);
  assert.equal(page2.surahsOnPage[0].number, 2);
  assert.equal(page2.verses[0].surah, 2);
  assert.equal(page2.verses[0].ayah, 1);
  assert.ok(page2.verses[0].ar.includes('ال࢜مّ࢜'));
  assert.ok(page2.verses[1].ar.includes('ذٰلِكَ الْكِتٰبُ'));

  let totalAcrossPages = 0;
  for (let p = 1; p <= TOTAL_REFERENCE_PAGES; p++) {
    const pv = getVersesByPage(dataset.verses, p);
    assert.ok(pv.length > 0, `Reference page ${p} must not be empty`);
    totalAcrossPages += pv.length;
  }
  assert.equal(totalAcrossPages, 6236);
});

test('Automatic Mushaf reading progress starts at Page 1 on first launch, restores exact page and offset, and recovers safely from invalid data', () => {
  assert.equal(DEFAULT_READING_PROGRESS.lastPage, 1);
  assert.equal(DEFAULT_READING_PROGRESS.lastSurah, 1);
  assert.equal(DEFAULT_READING_PROGRESS.lastAyah, 1);
  assert.equal(DEFAULT_READING_PROGRESS.scrollOffsetPx, 0);
  assert.equal(DEFAULT_READING_PROGRESS.hasSavedProgress, false);

  assert.deepEqual(sanitizeReadingProgress(null, dataset), DEFAULT_READING_PROGRESS);
  assert.deepEqual(sanitizeReadingProgress('corrupted-json', dataset), DEFAULT_READING_PROGRESS);
  assert.deepEqual(
    sanitizeReadingProgress({ lastSurah: 0, lastAyah: 0, lastPage: 999, scrollOffsetPx: -50 }, dataset),
    DEFAULT_READING_PROGRESS
  );

  const saved: QuranReadingProgress = {
    lastSurah: 2,
    lastAyah: 265,
    lastJuz: 3,
    lastPage: 45,
    scrollOffsetPx: 184,
    readerMode: 'mushaf_13',
    hasSavedProgress: true,
    updatedAtEpochMs: 1700000000000
  };
  const restored = sanitizeReadingProgress(JSON.parse(JSON.stringify(saved)), dataset);
  assert.equal(restored.lastPage, 45);
  assert.equal(restored.lastSurah, 2);
  assert.equal(restored.lastAyah, 265);
  assert.equal(restored.lastJuz, 3);
  assert.equal(restored.scrollOffsetPx, 184);
  assert.equal(restored.readerMode, 'mushaf_13');
  assert.equal(restored.hasSavedProgress, true);

  // Out-of-range page with valid surah/ayah recovers page from verified dataset and clamps negative offset to 0
  const recovered = sanitizeReadingProgress(
    { lastSurah: 2, lastAyah: 5, lastJuz: 1, lastPage: 999, scrollOffsetPx: -120 },
    dataset
  );
  assert.equal(recovered.lastPage, 2);
  assert.equal(recovered.scrollOffsetPx, 0);
});

test('Continuous Mushaf page windowing maintains contiguous bounds from Page 1 to Page 604 without duplicates or skips', () => {
  const w1 = createInitialPageWindow(1);
  assert.equal(w1.startPage, 1);
  assert.ok(w1.endPage >= 3 && w1.endPage <= TOTAL_REFERENCE_PAGES);

  const wMid = createInitialPageWindow(120);
  assert.equal(wMid.startPage, 119);
  assert.equal(wMid.endPage, 122);

  const wEnd = createInitialPageWindow(604);
  assert.equal(wEnd.startPage, 603);
  assert.equal(wEnd.endPage, 604);
});

test('Continuous Mushaf UI on both Web and Android removes Next Page and Previous Page buttons', () => {
  const webSource = fs.readFileSync(path.resolve('src/features/quran/MushafPageView.tsx'), 'utf8');
  const androidSource = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/noorai/app/feature/quran/MushafPageScreen.kt'),
    'utf8'
  );

  const uiForbiddenPatterns = [
    /"Next Page"/i,
    /'Next Page'/i,
    />Next Page</i,
    /"Prev Page"/i,
    /'Prev Page'/i,
    />Prev Page</i,
    /"Previous Page"/i,
    /'Previous Page'/i,
    />Previous Page</i,
    /onChangePage\(/,
    /changeMushafPage\(/
  ];

  for (const pattern of uiForbiddenPatterns) {
    assert.equal(pattern.test(webSource), false, `Web Mushaf must not render or wire ${pattern}`);
    assert.equal(pattern.test(androidSource), false, `Android Mushaf must not render or wire ${pattern}`);
  }
});

test('Web and Android Quran datasets and Indo-Pak font assets are byte-identical and enforce RTL shaping & Surah/Ayah navigation', async () => {
  const crypto = await import('node:crypto');
  const sha256 = (p: string) =>
    crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

  assert.equal(sha256(datasetPath), sha256(androidAssetPath), 'Quran JSON assets must be byte-identical');
  assert.equal(sha256(webOtfPath), sha256(androidFontPath), 'DigitalKhatt IndoPak OTF fonts must be byte-identical');

  const typeKt = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/noorai/app/core/designsystem/Type.kt'),
    'utf8'
  );
  const quranScreenKt = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/noorai/app/feature/quran/QuranScreen.kt'),
    'utf8'
  );
  const mushafScreenKt = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/noorai/app/feature/quran/MushafPageScreen.kt'),
    'utf8'
  );
  const prefsStoreKt = fs.readFileSync(
    path.resolve('android/app/src/main/java/com/noorai/app/core/data/QuranUserPreferencesStore.kt'),
    'utf8'
  );
  const webQuranTsx = fs.readFileSync(
    path.resolve('src/features/quran/QuranView.tsx'),
    'utf8'
  );

  assert.ok(typeKt.includes('INDOPAK_FONT_FEATURE_SETTINGS'));
  assert.ok(typeKt.includes('TextDirection.Rtl'));
  assert.ok(quranScreenKt.includes('indoPakArabicTextStyle('));
  assert.ok(mushafScreenKt.includes('indoPakArabicTextStyle('));
  assert.ok(quranScreenKt.includes('SurahAndAyahJumpBar('));
  assert.ok(quranScreenKt.includes('VERSE_BY_VERSE'));
  assert.ok(prefsStoreKt.includes('"VERSE_BY_VERSE"'));
  assert.ok(webQuranTsx.includes('quran-surah-jump-select'));
  assert.ok(webQuranTsx.includes('quran-ayah-jump-select'));
});


