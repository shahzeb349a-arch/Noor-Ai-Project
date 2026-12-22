import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Languages,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Volume2
} from 'lucide-react';
import type {
  LanguageCode,
  QuranBookmark,
  QuranDataset,
  QuranReadingProgress,
  QuranReciterId,
  QuranTranslationKey,
  QuranTranslationLanguage,
  QuranVerseFull
} from '../../core/model/types';
import type { UiStrings } from '../../core/i18n/translations';
import {
  CANONICAL_BISMILLAH,
  DEFAULT_READING_PROGRESS,
  RECITER_CATALOG,
  TOTAL_REFERENCE_PAGES,
  TRANSLATION_CATALOG,
  getVersesByJuz,
  getVersesByPage,
  getVersesBySurah,
  loadCompleteQuranDataset,
  sanitizeReadingProgress,
  searchSurahs,
  searchVerses,
  splitBismillahPrefix
} from '../../core/data/quranRepository';
import { MushafPageView, type MushafScrollProgressPayload } from './MushafPageView';
import {
  NoorButton,
  NoorCard,
  NoorEmptyState,
  NoorErrorState,
  NoorLoadingState,
  NoorSectionHeader,
  NoorSourceLine
} from '../../core/ui/NoorComponents';

interface QuranViewProps {
  language: LanguageCode;
  strings: UiStrings;
}

type BrowseTab = 'surahs' | 'juz' | 'bookmarks';
type ReaderScope = 'surah' | 'juz';
type ReaderLayoutMode = 'mushaf_13' | 'continuous' | 'verse_by_verse';

const STORAGE_BOOKMARKS_KEY = 'noor_quran_bookmarks_v2';
const STORAGE_PROGRESS_KEY = 'noor_quran_progress_v2';
const STORAGE_READER_OPEN_KEY = 'noor_quran_reader_open_v2';
const STORAGE_ARABIC_FONT_SIZE_KEY = 'noor_quran_arabic_px_v2';
const STORAGE_TRANS_FONT_SIZE_KEY = 'noor_quran_trans_px_v2';
const STORAGE_TRANS_VISIBLE_KEY = 'noor_quran_trans_visible_v2';
const STORAGE_TRANS_KEY = 'noor_quran_translation_v2';
const STORAGE_TRANSLIT_KEY = 'noor_quran_translit_v2';

const VALID_TRANSLATION_KEYS: QuranTranslationKey[] = [
  'ur_maududi',
  'ur_jalandhry',
  'en_sahih',
  'en_yusufali',
  'ar_muyassar'
];

const TRANSLATION_LANGUAGES: Array<{
  id: QuranTranslationLanguage;
  label: string;
  defaultKey: QuranTranslationKey;
}> = [
  { id: 'ur', label: 'اردو · Urdu', defaultKey: 'ur_maududi' },
  { id: 'en', label: 'English', defaultKey: 'en_sahih' },
  { id: 'ar', label: 'العربية · تفسير', defaultKey: 'ar_muyassar' }
];

export function QuranView({ language, strings }: QuranViewProps) {
  const [dataset, setDataset] = useState<QuranDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [readingProgress, setReadingProgress] = useState<QuranReadingProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? sanitizeReadingProgress(JSON.parse(raw)) : { ...DEFAULT_READING_PROGRESS };
    } catch {
      return { ...DEFAULT_READING_PROGRESS };
    }
  });

  const [browseTab, setBrowseTab] = useState<BrowseTab>('surahs');
  const [searchQuery, setSearchQuery] = useState('');
  const [isReaderOpen, setIsReaderOpen] = useState<boolean>(() => {
    const savedOpen = localStorage.getItem(STORAGE_READER_OPEN_KEY);
    // Open straight into the Continuous Mushaf Reader by default unless user backed out to Index.
    return savedOpen !== 'false';
  });
  const [readerScope, setReaderScope] = useState<ReaderScope>('surah');
  const [activeSurahNumber, setActiveSurahNumber] = useState<number>(
    () => readingProgress.lastSurah || 1
  );
  const [activeJuzNumber, setActiveJuzNumber] = useState<number>(
    () => readingProgress.lastJuz || 1
  );
  const [activePageNumber, setActivePageNumber] = useState<number>(
    () => readingProgress.lastPage || 1
  );
  const [restoreScrollOffsetPx, setRestoreScrollOffsetPx] = useState<number>(
    () => readingProgress.scrollOffsetPx || 0
  );
  const [mushafTargetVerseKey, setMushafTargetVerseKey] = useState<string | null>(() =>
    readingProgress.hasSavedProgress
      ? `${readingProgress.lastSurah}:${readingProgress.lastAyah}`
      : null
  );
  const [mushafRestoreKey, setMushafRestoreKey] = useState(0);
  const [layoutMode, setLayoutMode] = useState<ReaderLayoutMode>(() =>
    readingProgress.hasSavedProgress && readingProgress.readerMode
      ? readingProgress.readerMode
      : 'mushaf_13'
  );
  const [isFullPageMushaf, setIsFullPageMushaf] = useState(false);
  const [showMushafInfoBar, setShowMushafInfoBar] = useState(false);
  const [singleVerseIndex, setSingleVerseIndex] = useState(0);
  const [pendingScrollVerseKey, setPendingScrollVerseKey] = useState<string | null>(null);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number>(
    () => readingProgress.lastAyah || 1
  );

  const [arabicFontPx, setArabicFontPx] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_ARABIC_FONT_SIZE_KEY));
    return Number.isFinite(saved) && saved >= 22 && saved <= 48 ? saved : 32;
  });

  const [translationFontPx, setTranslationFontPx] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_TRANS_FONT_SIZE_KEY));
    return Number.isFinite(saved) && saved >= 13 && saved <= 28 ? saved : 17;
  });

  const [translationVisible, setTranslationVisible] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_TRANS_VISIBLE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [selectedTranslation, setSelectedTranslation] = useState<QuranTranslationKey>(() => {
    const saved = localStorage.getItem(STORAGE_TRANS_KEY) as QuranTranslationKey | null;
    if (saved && VALID_TRANSLATION_KEYS.includes(saved)) {
      return saved;
    }
    return language === 'ur' ? 'ur_maududi' : language === 'ar' ? 'ar_muyassar' : 'en_sahih';
  });

  const [showTransliteration, setShowTransliteration] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_TRANSLIT_KEY);
    return saved === null ? false : saved === 'true';
  });

  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as QuranBookmark[]) : [];
    } catch {
      return [];
    }
  });

  // Optional online audio recitation state
  const [selectedReciter, setSelectedReciter] = useState<QuranReciterId>('ar.alafasy');
  const [playingVerseId, setPlayingVerseId] = useState<number | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const loaded = await loadCompleteQuranDataset();
      setDataset(loaded);
      try {
        const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
        if (raw) {
          const validated = sanitizeReadingProgress(JSON.parse(raw), loaded);
          setReadingProgress(validated);
          setActiveSurahNumber(validated.lastSurah);
          setSelectedAyahNumber(validated.lastAyah);
          setActiveJuzNumber(validated.lastJuz);
          setActivePageNumber(validated.lastPage);
          setRestoreScrollOffsetPx(validated.scrollOffsetPx);
          setMushafTargetVerseKey(
            validated.hasSavedProgress ? `${validated.lastSurah}:${validated.lastAyah}` : null
          );
          if (validated.hasSavedProgress && validated.readerMode) {
            setLayoutMode(validated.readerMode);
            if (validated.readerMode === 'continuous') {
              setPendingScrollVerseKey(`${validated.lastSurah}:${validated.lastAyah}`);
            } else if (validated.readerMode === 'verse_by_verse') {
              const surahVerses = getVersesBySurah(loaded.verses, validated.lastSurah);
              const idx = Math.max(
                0,
                surahVerses.findIndex((v) => v.ayah === validated.lastAyah)
              );
              setSingleVerseIndex(idx);
            }
          }
          setMushafRestoreKey((k) => k + 1);
        }
      } catch {
        setReadingProgress({ ...DEFAULT_READING_PROGRESS });
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load Quran dataset.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_READER_OPEN_KEY, String(isReaderOpen));
    } catch {
      // Ignore storage quota errors
    }
  }, [isReaderOpen]);

  useEffect(() => {
    localStorage.setItem(STORAGE_ARABIC_FONT_SIZE_KEY, String(arabicFontPx));
  }, [arabicFontPx]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TRANS_FONT_SIZE_KEY, String(translationFontPx));
  }, [translationFontPx]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TRANS_VISIBLE_KEY, String(translationVisible));
  }, [translationVisible]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TRANS_KEY, selectedTranslation);
  }, [selectedTranslation]);

  useEffect(() => {
    localStorage.setItem(STORAGE_TRANSLIT_KEY, String(showTransliteration));
  }, [showTransliteration]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingVerseId(null);
  };

  const toggleVerseAudio = (verse: QuranVerseFull) => {
    if (playingVerseId === verse.id) {
      stopAudio();
      return;
    }
    stopAudio();
    setAudioNotice(null);

    const reciter = RECITER_CATALOG.find((r) => r.id === selectedReciter) || RECITER_CATALOG[0];
    const audioUrl = `${reciter.baseUrl}/${verse.id}.mp3`;
    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    setPlayingVerseId(verse.id);

    audio.onended = () => setPlayingVerseId(null);
    audio.onerror = () => {
      setPlayingVerseId(null);
      setAudioNotice(
        'Audio recitation requires an active internet connection. Offline text and translations remain fully available.'
      );
    };
    void audio.play().catch(() => {
      setPlayingVerseId(null);
      setAudioNotice(
        'Audio playback unavailable offline or blocked by browser autoplay policy. Offline reading remains active.'
      );
    });
  };

  const persistProgress = (progress: QuranReadingProgress) => {
    const next: QuranReadingProgress = {
      ...progress,
      hasSavedProgress: true,
      updatedAtEpochMs: Date.now()
    };
    setReadingProgress(next);
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const openMushafPage = (
    pageNumber: number,
    scrollOffsetPx = 0,
    fullPage = false,
    persistImmediately = true,
    verseKey: string | null = null
  ) => {
    if (!dataset) return;
    stopAudio();
    const clamped = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, pageNumber));
    const pageVerses = getVersesByPage(dataset.verses, clamped);
    const chosen =
      (verseKey && pageVerses.find((v) => `${v.surah}:${v.ayah}` === verseKey)) || pageVerses[0];
    setReaderScope('surah');
    if (chosen) {
      setActiveSurahNumber(chosen.surah);
      setSelectedAyahNumber(chosen.ayah);
      setActiveJuzNumber(chosen.juz);
      if (persistImmediately) {
        persistProgress({
          lastSurah: chosen.surah,
          lastAyah: chosen.ayah,
          lastJuz: chosen.juz,
          lastPage: clamped,
          scrollOffsetPx: Math.max(0, scrollOffsetPx),
          readerMode: 'mushaf_13'
        });
      }
    }
    setActivePageNumber(clamped);
    setRestoreScrollOffsetPx(Math.max(0, scrollOffsetPx));
    setMushafTargetVerseKey(verseKey);
    setMushafRestoreKey((k) => k + 1);
    setLayoutMode('mushaf_13');
    setIsFullPageMushaf(fullPage);
    setIsReaderOpen(true);
  };

  const openSurah = (surahNumber: number, targetAyah = 1) => {
    if (!dataset) return;
    stopAudio();
    const verses = getVersesBySurah(dataset.verses, surahNumber);
    const idx = Math.max(
      0,
      verses.findIndex((v) => v.ayah === targetAyah)
    );
    const chosen = verses[idx] || verses[0];
    if (!chosen) return;

    if (layoutMode === 'mushaf_13') {
      openMushafPage(chosen.page, 0, false, true, `${chosen.surah}:${chosen.ayah}`);
      return;
    }

    setReaderScope('surah');
    setActiveSurahNumber(surahNumber);
    setSelectedAyahNumber(chosen.ayah);
    setActiveJuzNumber(chosen.juz);
    setActivePageNumber(chosen.page);
    setRestoreScrollOffsetPx(0);
    setMushafTargetVerseKey(`${chosen.surah}:${chosen.ayah}`);
    setSingleVerseIndex(idx);
    setPendingScrollVerseKey(layoutMode === 'continuous' ? `${chosen.surah}:${chosen.ayah}` : null);
    setIsFullPageMushaf(false);
    setIsReaderOpen(true);
    persistProgress({
      lastSurah: chosen.surah,
      lastAyah: chosen.ayah,
      lastJuz: chosen.juz,
      lastPage: chosen.page,
      scrollOffsetPx: 0,
      readerMode: layoutMode
    });
  };

  const openJuz = (juzNumber: number) => {
    if (!dataset) return;
    stopAudio();
    const verses = getVersesByJuz(dataset.verses, juzNumber);
    const first = verses[0];
    if (!first) return;

    if (layoutMode === 'mushaf_13') {
      openMushafPage(first.page, 0, false, true, `${first.surah}:${first.ayah}`);
      return;
    }

    setReaderScope('juz');
    setActiveSurahNumber(first.surah);
    setSelectedAyahNumber(first.ayah);
    setActiveJuzNumber(juzNumber);
    setActivePageNumber(first.page);
    setRestoreScrollOffsetPx(0);
    setMushafTargetVerseKey(`${first.surah}:${first.ayah}`);
    setSingleVerseIndex(0);
    setPendingScrollVerseKey(layoutMode === 'continuous' ? `${first.surah}:${first.ayah}` : null);
    setIsFullPageMushaf(false);
    setIsReaderOpen(true);
    persistProgress({
      lastSurah: first.surah,
      lastAyah: first.ayah,
      lastJuz: juzNumber,
      lastPage: first.page,
      scrollOffsetPx: 0,
      readerMode: layoutMode
    });
  };

  const openQuranReaderResume = () => {
    if (!dataset) return;
    if (!readingProgress.hasSavedProgress) {
      openMushafPage(1, 0, false, false, null);
      return;
    }
    if (readingProgress.readerMode === 'continuous' || readingProgress.readerMode === 'verse_by_verse') {
      stopAudio();
      const verses = getVersesBySurah(dataset.verses, readingProgress.lastSurah);
      const idx = Math.max(
        0,
        verses.findIndex((v) => v.ayah === readingProgress.lastAyah)
      );
      setReaderScope('surah');
      setActiveSurahNumber(readingProgress.lastSurah);
      setSelectedAyahNumber(readingProgress.lastAyah);
      setActiveJuzNumber(readingProgress.lastJuz);
      setActivePageNumber(readingProgress.lastPage);
      setSingleVerseIndex(idx);
      setPendingScrollVerseKey(
        readingProgress.readerMode === 'continuous'
          ? `${readingProgress.lastSurah}:${readingProgress.lastAyah}`
          : null
      );
      setLayoutMode(readingProgress.readerMode);
      setIsFullPageMushaf(false);
      setIsReaderOpen(true);
      return;
    }
    openMushafPage(
      readingProgress.lastPage,
      readingProgress.scrollOffsetPx,
      false,
      false,
      `${readingProgress.lastSurah}:${readingProgress.lastAyah}`
    );
  };

  const handleCommitMushafScrollProgress = (payload: MushafScrollProgressPayload) => {
    setActiveSurahNumber(payload.surah);
    setSelectedAyahNumber(payload.ayah);
    setActiveJuzNumber(payload.juz);
    persistProgress({
      lastSurah: payload.surah,
      lastAyah: payload.ayah,
      lastJuz: payload.juz,
      lastPage: payload.pageNumber,
      scrollOffsetPx: payload.scrollOffsetPx,
      readerMode: 'mushaf_13'
    });
  };

  const jumpToSurahAndAyah = (surahNumber: number, ayahNumber = 1) => {
    if (!dataset) return;
    stopAudio();
    const verses = getVersesBySurah(dataset.verses, surahNumber);
    const idx = Math.max(
      0,
      verses.findIndex((v) => v.ayah === ayahNumber)
    );
    const chosen = verses[idx] || verses[0];
    if (!chosen) return;

    if (layoutMode === 'mushaf_13') {
      openMushafPage(chosen.page, 0, isFullPageMushaf, true, `${chosen.surah}:${chosen.ayah}`);
      return;
    }

    setReaderScope('surah');
    setActiveSurahNumber(chosen.surah);
    setSelectedAyahNumber(chosen.ayah);
    setActiveJuzNumber(chosen.juz);
    setActivePageNumber(chosen.page);
    setSingleVerseIndex(idx);
    setMushafTargetVerseKey(`${chosen.surah}:${chosen.ayah}`);
    setPendingScrollVerseKey(layoutMode === 'continuous' ? `${chosen.surah}:${chosen.ayah}` : null);
    persistProgress({
      lastSurah: chosen.surah,
      lastAyah: chosen.ayah,
      lastJuz: chosen.juz,
      lastPage: chosen.page,
      scrollOffsetPx: 0,
      readerMode: layoutMode
    });
  };

  const handleSwitchReaderMode = (nextMode: ReaderLayoutMode) => {
    if (!dataset) return;
    setIsFullPageMushaf(false);
    const targetSurah = activeSurahNumber || readingProgress.lastSurah || 1;
    const targetAyah = selectedAyahNumber || readingProgress.lastAyah || 1;
    const targetVerse =
      dataset.verses.find((v) => v.surah === targetSurah && v.ayah === targetAyah) ||
      getVersesBySurah(dataset.verses, targetSurah)[0];

    if (nextMode === 'mushaf_13') {
      const targetPage =
        targetVerse?.page ||
        (readerScope === 'surah' && activeSurahMeta
          ? activeSurahMeta.pageStart
          : readerVerses[0]?.page || readingProgress.lastPage || 1);
      openMushafPage(
        targetPage,
        0,
        false,
        true,
        targetVerse ? `${targetVerse.surah}:${targetVerse.ayah}` : null
      );
      return;
    }

    setLayoutMode(nextMode);
    if (readerScope === 'surah' && targetVerse) {
      const surahVerses = getVersesBySurah(dataset.verses, targetVerse.surah);
      const idx = Math.max(
        0,
        surahVerses.findIndex((v) => v.ayah === targetVerse.ayah)
      );
      setSingleVerseIndex(idx);
      setPendingScrollVerseKey(
        nextMode === 'continuous' ? `${targetVerse.surah}:${targetVerse.ayah}` : null
      );
      persistProgress({
        lastSurah: targetVerse.surah,
        lastAyah: targetVerse.ayah,
        lastJuz: targetVerse.juz,
        lastPage: targetVerse.page,
        scrollOffsetPx: 0,
        readerMode: nextMode
      });
    } else if (readerScope === 'juz' && readerVerses.length > 0) {
      const idx = Math.max(
        0,
        readerVerses.findIndex((v) => v.surah === targetSurah && v.ayah === targetAyah)
      );
      setSingleVerseIndex(idx);
      const v = readerVerses[idx];
      if (nextMode === 'continuous' && v) {
        setPendingScrollVerseKey(`${v.surah}:${v.ayah}`);
      }
    }
  };

  const toggleBookmark = (verse: QuranVerseFull) => {
    if (!dataset) return;
    const surahMeta = dataset.surahs.find((s) => s.number === verse.surah);
    if (!surahMeta) return;
    const exists = bookmarks.some((b) => b.surah === verse.surah && b.ayah === verse.ayah);
    const updated = exists
      ? bookmarks.filter((b) => !(b.surah === verse.surah && b.ayah === verse.ayah))
      : [
          {
            surah: verse.surah,
            ayah: verse.ayah,
            surahNameEn: surahMeta.englishName,
            surahNameAr: surahMeta.nameArabic,
            savedAtEpochMs: Date.now()
          },
          ...bookmarks
        ];
    setBookmarks(updated);
    localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(updated));
  };

  const filteredSurahs = useMemo(
    () => (dataset ? searchSurahs(dataset.surahs, searchQuery) : []),
    [dataset, searchQuery]
  );

  const matchedVerses = useMemo(
    () =>
      dataset ? searchVerses(dataset.verses, searchQuery, selectedTranslation, 40) : [],
    [dataset, searchQuery, selectedTranslation]
  );

  const readerVerses = useMemo(() => {
    if (!dataset) return [];
    return readerScope === 'surah'
      ? getVersesBySurah(dataset.verses, activeSurahNumber)
      : getVersesByJuz(dataset.verses, activeJuzNumber);
  }, [dataset, readerScope, activeSurahNumber, activeJuzNumber]);

  useEffect(() => {
    if (!isReaderOpen || layoutMode !== 'continuous' || !pendingScrollVerseKey) return;
    const targetId = `quran-ayah-${pendingScrollVerseKey.replace(':', '-')}`;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setPendingScrollVerseKey(null);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isReaderOpen, layoutMode, pendingScrollVerseKey, readerVerses]);

  const activeSurahMeta = useMemo(
    () => dataset?.surahs.find((s) => s.number === activeSurahNumber) || null,
    [dataset, activeSurahNumber]
  );

  const activeTranslationMeta =
    TRANSLATION_CATALOG.find((t) => t.id === selectedTranslation) || TRANSLATION_CATALOG[0];
  const activeLanguageGroup = activeTranslationMeta.language;
  const editionsForActiveLanguage = TRANSLATION_CATALOG.filter(
    (t) => t.language === activeLanguageGroup
  );
  const activeReciterMeta =
    RECITER_CATALOG.find((r) => r.id === selectedReciter) || RECITER_CATALOG[0];

  const handleSelectTranslationLanguage = (langGroup: QuranTranslationLanguage) => {
    const firstMatch = TRANSLATION_CATALOG.find((t) => t.language === langGroup);
    if (firstMatch) {
      setSelectedTranslation(firstMatch.id);
    }
  };

  if (loading) {
    return (
      <NoorCard>
        <NoorLoadingState label="Loading verified offline 114-Surah Indo-Pak Quran dataset..." />
      </NoorCard>
    );
  }

  if (loadError || !dataset) {
    return (
      <NoorCard>
        <NoorErrorState
          message={loadError || 'Unable to load Quran dataset.'}
          onRetry={() => void loadData()}
        />
      </NoorCard>
    );
  }

  const getTranslationStyleClass = (info: typeof activeTranslationMeta) => {
    if (info.language === 'ur') return 'font-urdu text-right';
    if (info.language === 'ar') return 'font-arabic text-right';
    return 'text-left leading-relaxed';
  };

  // Reader View
  if (isReaderOpen) {
    const displayedVerses =
      layoutMode === 'verse_by_verse'
        ? readerVerses.slice(singleVerseIndex, singleVerseIndex + 1)
        : readerVerses;

    return (
      <div className="space-y-4">
        {/* Compact Reader Header in Mushaf Mode vs Full Controls in Verse Modes */}
        {layoutMode === 'mushaf_13' ? (
          <div className="w-full max-w-2xl mx-auto rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] px-3.5 py-2.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <NoorButton
                  variant="outline"
                  onClick={() => {
                    stopAudio();
                    setIsFullPageMushaf(false);
                    setIsReaderOpen(false);
                  }}
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  <span>Index</span>
                </NoorButton>
                <div className="min-w-0">
                  <h1 className="font-display text-base sm:text-lg font-semibold text-[#0A1628] dark:text-white truncate">
                    13-Line Indo-Pak Mushaf
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D]"
                  role="group"
                  aria-label="Reader view mode"
                >
                  {(
                    [
                      { id: 'mushaf_13', label: '13-Line Mushaf' },
                      { id: 'continuous', label: 'Continuous' },
                      { id: 'verse_by_verse', label: 'Verse' }
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      data-testid={`quran-mode-${mode.id}`}
                      onClick={() => handleSwitchReaderMode(mode.id)}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        layoutMode === mode.id
                          ? 'bg-[#0B6E4F] text-white'
                          : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0A1628] dark:hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowMushafInfoBar((v) => !v)}
                  className="min-h-[36px] px-2.5 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] text-xs font-medium text-[#475569] dark:text-[#94A3B8] cursor-pointer"
                >
                  {showMushafInfoBar ? 'Hide Info' : 'Audio & Info'}
                </button>
              </div>
            </div>

            {/* Inline Quick Surah & Ayah Navigation in Mushaf Mode */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DCE1DA] dark:border-[#1F324D]">
              <label htmlFor="mushaf-surah-jump" className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] sr-only">
                Select Surah
              </label>
              <select
                id="mushaf-surah-jump"
                data-testid="quran-surah-jump-select"
                value={activeSurahNumber}
                onChange={(e) => jumpToSurahAndAyah(Number(e.target.value), 1)}
                className="flex-1 min-w-[180px] min-h-[38px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs font-medium text-[#0A1628] dark:text-white"
              >
                {dataset.surahs.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.englishName} ({s.nameArabic}) — {s.numberOfAyahs} Ayahs
                  </option>
                ))}
              </select>
              <label htmlFor="mushaf-ayah-jump" className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] sr-only">
                Jump to Ayah
              </label>
              <select
                id="mushaf-ayah-jump"
                data-testid="quran-ayah-jump-select"
                value={Math.min(
                  selectedAyahNumber,
                  activeSurahMeta?.numberOfAyahs || 1
                )}
                onChange={(e) => jumpToSurahAndAyah(activeSurahNumber, Number(e.target.value))}
                className="min-w-[116px] min-h-[38px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs font-medium tabular-nums text-[#0A1628] dark:text-white"
              >
                {Array.from({ length: activeSurahMeta?.numberOfAyahs || 1 }, (_, i) => i + 1).map(
                  (num) => (
                    <option key={num} value={num}>
                      Ayah {num}
                    </option>
                  )
                )}
              </select>
            </div>

            {showMushafInfoBar && (
              <div className="pt-2.5 border-t border-[#DCE1DA] dark:border-[#1F324D] space-y-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="quran-reciter-select" className="font-medium whitespace-nowrap">
                    Reciter:
                  </label>
                  <select
                    id="quran-reciter-select"
                    value={selectedReciter}
                    onChange={(e) => {
                      stopAudio();
                      setSelectedReciter(e.target.value as QuranReciterId);
                    }}
                    className="flex-1 min-h-[38px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs font-medium text-[#0A1628] dark:text-white"
                  >
                    {RECITER_CATALOG.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <p>
                  Script & Font: {dataset.metadata.arabicEdition.name} ·{' '}
                  {dataset.metadata.arabicEdition.fontName || 'DigitalKhatt IndoPak Regular'} (
                  {dataset.metadata.arabicEdition.fontLicense || dataset.metadata.arabicEdition.license})
                </p>
                <p className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#9E7812] dark:text-[#E0B94C]" aria-hidden="true" />
                  Audio: {activeReciterMeta.name} · {activeReciterMeta.source} ({activeReciterMeta.license})
                </p>
              </div>
            )}

            {audioNotice && (
              <NoorErrorState message={audioNotice} onRetry={() => setAudioNotice(null)} retryLabel="Dismiss" />
            )}
          </div>
        ) : (
          <NoorCard className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <NoorButton
                  variant="outline"
                  onClick={() => {
                    stopAudio();
                    setIsFullPageMushaf(false);
                    setIsReaderOpen(false);
                  }}
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  <span>Index</span>
                </NoorButton>
                <div className="min-w-0">
                  <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0A1628] dark:text-white truncate">
                    {readerScope === 'surah' && activeSurahMeta
                      ? `${activeSurahMeta.number}. ${activeSurahMeta.englishName} — ${activeSurahMeta.englishNameTranslation}`
                      : `Juz ${activeJuzNumber}`}
                  </h1>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    {readerScope === 'surah' && activeSurahMeta
                      ? `${activeSurahMeta.nameArabic} · ${activeSurahMeta.revelationType} · ${activeSurahMeta.numberOfAyahs} Verses · Juz ${activeSurahMeta.juzStart}`
                      : `${readerVerses.length} Verses in Juz ${activeJuzNumber}`}
                  </p>
                </div>
              </div>

              {readerScope === 'surah' && (
                <div className="flex items-center gap-2 shrink-0">
                  <NoorButton
                    variant="outline"
                    disabled={activeSurahNumber <= 1}
                    onClick={() => openSurah(activeSurahNumber - 1, 1)}
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                    <span>Prev Surah</span>
                  </NoorButton>
                  <NoorButton
                    variant="outline"
                    disabled={activeSurahNumber >= 114}
                    onClick={() => openSurah(activeSurahNumber + 1, 1)}
                  >
                    <span>Next Surah</span>
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </NoorButton>
                </div>
              )}
            </div>

            {/* Quick Surah & Ayah Navigation Bar */}
            <div className="pt-4 border-t border-[#DCE1DA] dark:border-[#1F324D] flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <label
                  htmlFor="reader-surah-jump"
                  className="block text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  Surah (1–114)
                </label>
                <select
                  id="reader-surah-jump"
                  data-testid="quran-surah-jump-select"
                  value={activeSurahNumber}
                  onChange={(e) => jumpToSurahAndAyah(Number(e.target.value), 1)}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-sm font-medium text-[#0A1628] dark:text-white"
                >
                  {dataset.surahs.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.englishName} ({s.nameArabic}) — {s.numberOfAyahs} Ayahs
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[140px]">
                <label
                  htmlFor="reader-ayah-jump"
                  className="block text-[11px] font-medium text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  {readerScope === 'surah'
                    ? `Jump to Ayah (1–${activeSurahMeta?.numberOfAyahs || 1})`
                    : `Jump to Verse (1–${readerVerses.length})`}
                </label>
                <select
                  id="reader-ayah-jump"
                  data-testid="quran-ayah-jump-select"
                  value={
                    readerScope === 'surah'
                      ? Math.min(selectedAyahNumber, activeSurahMeta?.numberOfAyahs || 1)
                      : singleVerseIndex + 1
                  }
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (readerScope === 'surah') {
                      jumpToSurahAndAyah(activeSurahNumber, num);
                    } else {
                      const idx = Math.max(0, Math.min(readerVerses.length - 1, num - 1));
                      const target = readerVerses[idx];
                      setSingleVerseIndex(idx);
                      if (target) {
                        setActiveSurahNumber(target.surah);
                        setSelectedAyahNumber(target.ayah);
                        setPendingScrollVerseKey(
                          layoutMode === 'continuous' ? `${target.surah}:${target.ayah}` : null
                        );
                        persistProgress({
                          lastSurah: target.surah,
                          lastAyah: target.ayah,
                          lastJuz: target.juz,
                          lastPage: target.page,
                          scrollOffsetPx: 0,
                          readerMode: layoutMode
                        });
                      }
                    }
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-sm font-medium tabular-nums text-[#0A1628] dark:text-white"
                >
                  {readerScope === 'surah'
                    ? Array.from(
                        { length: activeSurahMeta?.numberOfAyahs || 1 },
                        (_, i) => i + 1
                      ).map((num) => (
                        <option key={num} value={num}>
                          Ayah {num}
                        </option>
                      ))
                    : readerVerses.map((v, idx) => (
                        <option key={v.id} value={idx + 1}>
                          {v.surah}:{v.ayah}
                        </option>
                      ))}
                </select>
              </div>
            </div>

            {/* Reading Mode Selector + Translation Controls */}
            <div className="pt-4 border-t border-[#DCE1DA] dark:border-[#1F324D] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D]"
                    role="group"
                    aria-label="Reader view mode"
                  >
                    {(
                      [
                        { id: 'mushaf_13', label: '13-Line Mushaf (Prototype)' },
                        { id: 'continuous', label: 'Continuous' },
                        { id: 'verse_by_verse', label: 'Verse by Verse' }
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        data-testid={`quran-mode-${mode.id}`}
                        onClick={() => handleSwitchReaderMode(mode.id)}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                          layoutMode === mode.id
                            ? 'bg-[#0B6E4F] text-white'
                            : 'text-[#334155] dark:text-[#CBD5E1] hover:text-[#0A1628] dark:hover:text-white'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={translationVisible}
                    onClick={() => setTranslationVisible((v) => !v)}
                    className={`min-h-[44px] px-4 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                      translationVisible
                        ? 'border-[#0B6E4F] bg-[#0B6E4F] text-white'
                        : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-white'
                    }`}
                  >
                    {translationVisible ? (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{translationVisible ? 'Show Translation: ON' : 'Hide Translation (Arabic Only)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTransliteration((v) => !v)}
                    className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      showTransliteration
                        ? 'border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#A7F3D0]'
                        : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F]'
                    }`}
                  >
                    Transliteration: {showTransliteration ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Reciter Selector */}
                <div className="flex items-center gap-2 min-w-[220px]">
                  <label
                    htmlFor="quran-reciter-select"
                    className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] whitespace-nowrap"
                  >
                    Reciter:
                  </label>
                  <select
                    id="quran-reciter-select"
                    value={selectedReciter}
                    onChange={(e) => {
                      stopAudio();
                      setSelectedReciter(e.target.value as QuranReciterId);
                    }}
                    className="flex-1 min-h-[44px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs font-medium text-[#0A1628] dark:text-white"
                  >
                    {RECITER_CATALOG.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Independent Translation Language & Edition Controls (for Continuous / Verse-by-Verse) */}
              {translationVisible && (
                <div className="rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1628] dark:text-white">
                      <Languages className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399]" aria-hidden="true" />
                      <span>Translation Language (Independent of UI)</span>
                    </span>
                    <div className="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="Select translation language">
                      {TRANSLATION_LANGUAGES.map((langOpt) => (
                        <button
                          key={langOpt.id}
                          type="button"
                          onClick={() => handleSelectTranslationLanguage(langOpt.id)}
                          className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            activeLanguageGroup === langOpt.id
                              ? 'bg-[#0B6E4F] text-white'
                              : 'bg-white dark:bg-[#0F1D32] border border-[#DCE1DA] dark:border-[#1F324D] text-[#334155] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {langOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Edition selector for chosen language */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#475569] dark:text-[#94A3B8]">Edition:</span>
                    {editionsForActiveLanguage.map((ed) => (
                      <button
                        key={ed.id}
                        type="button"
                        onClick={() => setSelectedTranslation(ed.id)}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                          selectedTranslation === ed.id
                            ? 'border-[#C59B27] bg-[#FDF8EA] dark:bg-[#2A220D] text-[#7A5B0B] dark:text-[#F5D67B]'
                            : 'border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] text-[#475569] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {ed.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Independent Arabic & Translation Font Size Sliders */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    Indo-Pak Arabic Font Size ({arabicFontPx}px)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setArabicFontPx((s) => Math.max(22, s - 2))}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] cursor-pointer"
                      aria-label="Decrease Arabic font size"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={22}
                      max={48}
                      step={2}
                      value={arabicFontPx}
                      onChange={(e) => setArabicFontPx(Number(e.target.value))}
                      aria-label="Arabic font size"
                      className="flex-1 accent-[#0B6E4F]"
                    />
                    <button
                      type="button"
                      onClick={() => setArabicFontPx((s) => Math.min(48, s + 2))}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] cursor-pointer"
                      aria-label="Increase Arabic font size"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className={`space-y-1.5 ${!translationVisible ? 'opacity-50' : ''}`}>
                  <span className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    Translation Font Size ({translationFontPx}px)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!translationVisible}
                      onClick={() => setTranslationFontPx((s) => Math.max(13, s - 1))}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Decrease translation font size"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={13}
                      max={28}
                      step={1}
                      disabled={!translationVisible}
                      value={translationFontPx}
                      onChange={(e) => setTranslationFontPx(Number(e.target.value))}
                      aria-label="Translation font size"
                      className="flex-1 accent-[#0B6E4F]"
                    />
                    <button
                      type="button"
                      disabled={!translationVisible}
                      onClick={() => setTranslationFontPx((s) => Math.min(28, s + 1))}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] cursor-pointer disabled:cursor-not-allowed"
                      aria-label="Increase translation font size"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Provenance & License Identification Line */}
            <div className="pt-3 border-t border-[#DCE1DA] dark:border-[#1F324D] flex flex-col gap-1 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>
                Script & Font: {dataset.metadata.arabicEdition.name} ·{' '}
                {dataset.metadata.arabicEdition.fontName || 'DigitalKhatt IndoPak Regular'} (
                {dataset.metadata.arabicEdition.fontLicense || dataset.metadata.arabicEdition.license})
              </span>
              {translationVisible && (
                <span>
                  Translation ({activeTranslationMeta.languageLabel}): {activeTranslationMeta.name} —{' '}
                  {activeTranslationMeta.author} ({activeTranslationMeta.source})
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#9E7812] dark:text-[#E0B94C]" aria-hidden="true" />
                Audio: {activeReciterMeta.name} · {activeReciterMeta.source} ({activeReciterMeta.license})
              </span>
            </div>

            {audioNotice && (
              <NoorErrorState message={audioNotice} onRetry={() => setAudioNotice(null)} retryLabel="Dismiss" />
            )}
          </NoorCard>
        )}

        {layoutMode === 'mushaf_13' ? (
          <MushafPageView
            dataset={dataset}
            initialPageNumber={activePageNumber}
            initialScrollOffsetPx={restoreScrollOffsetPx}
            initialVerseKey={mushafTargetVerseKey}
            restoreKey={mushafRestoreKey}
            isFullPage={isFullPageMushaf}
            onToggleFullPage={() => setIsFullPageMushaf((v) => !v)}
            arabicFontPx={arabicFontPx}
            onChangeArabicFontPx={setArabicFontPx}
            selectedTranslation={selectedTranslation}
            onSelectTranslationLanguage={handleSelectTranslationLanguage}
            onSelectTranslation={setSelectedTranslation}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            playingVerseId={playingVerseId}
            onToggleAudio={toggleVerseAudio}
            onCommitScrollProgress={handleCommitMushafScrollProgress}
          />
        ) : (
          <>
            {/* Bismillah Header for Surahs 2..114 excluding At-Tawbah (9) */}
            {readerScope === 'surah' && activeSurahNumber !== 1 && activeSurahNumber !== 9 && (
              <NoorCard className="text-center py-6">
                <p
                  className="font-indopak text-3xl sm:text-4xl text-[#9E7812] dark:text-[#E0B94C]"
                  dir="rtl"
                  lang="ar"
                >
                  {CANONICAL_BISMILLAH}
                </p>
              </NoorCard>
            )}

            {/* Verses List */}
            <div className="space-y-4">
          {displayedVerses.map((verse) => {
            const split = splitBismillahPrefix(verse.surah, verse.ayah, verse.ar);
            const isBookmarked = bookmarks.some(
              (b) => b.surah === verse.surah && b.ayah === verse.ayah
            );
            const isPlaying = playingVerseId === verse.id;
            const isLastRead =
              readingProgress.lastSurah === verse.surah && readingProgress.lastAyah === verse.ayah;

            return (
              <div
                key={verse.id}
                id={`quran-ayah-${verse.surah}-${verse.ayah}`}
                data-testid={`quran-ayah-card-${verse.surah}-${verse.ayah}`}
                className="scroll-mt-24"
              >
                <NoorCard
                  className={`space-y-4 ${
                    isLastRead ? 'ring-1 ring-[#0B6E4F]/50 dark:ring-[#34D399]/40' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE1DA] dark:border-[#1F324D] pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <NoorSourceLine
                      sourceType="QURAN_PRIMARY"
                      citation={`${verse.surah}:${verse.ayah} · Juz ${verse.juz} · Page ${verse.page}`}
                      strings={strings}
                    />
                    {verse.sajda && (
                      <span className="text-xs font-semibold text-[#9E7812] dark:text-[#E0B94C]">
                        · Sajdah Tilawah
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleVerseAudio(verse)}
                      className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        isPlaying
                          ? 'border-[#0B6E4F] bg-[#0B6E4F] text-white'
                          : 'border-[#DCE1DA] dark:border-[#1F324D] hover:bg-[#F0F2EE] dark:hover:bg-[#10223D]'
                      }`}
                      aria-label={isPlaying ? 'Stop verse recitation' : 'Play verse recitation'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlaying ? 'Stop' : 'Listen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(verse)}
                      className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] hover:bg-[#F0F2EE] dark:hover:bg-[#10223D] flex items-center justify-center gap-1.5 text-xs font-medium text-[#9E7812] dark:text-[#E0B94C] cursor-pointer"
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        persistProgress({
                          lastSurah: verse.surah,
                          lastAyah: verse.ayah,
                          lastJuz: verse.juz,
                          lastPage: verse.page,
                          scrollOffsetPx: 0,
                          readerMode: layoutMode
                        })
                      }
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap ${
                        isLastRead
                          ? 'border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#A7F3D0]'
                          : 'border-[#DCE1DA] dark:border-[#1F324D] text-[#475569] dark:text-[#94A3B8] hover:text-[#0A1628] dark:hover:text-white'
                      }`}
                    >
                      {isLastRead ? 'Last Read' : 'Mark Read'}
                    </button>
                  </div>
                </div>

                {/* Primary Indo-Pak Quranic Arabic Text */}
                <p
                  className="font-indopak text-right text-[#0A1628] dark:text-[#F8FAFC]"
                  style={{ fontSize: `${arabicFontPx}px`, lineHeight: 2.3 }}
                  dir="rtl"
                  lang="ar"
                >
                  {split.verseText}
                </p>

                {showTransliteration && (
                  <p className="text-sm italic text-[#0B6E4F] dark:text-[#34D399]" dir="ltr">
                    {verse.tr}
                  </p>
                )}

                {/* Translation beneath verse — rendered ONLY when Show Translation is enabled */}
                {translationVisible && (
                  <div className="pt-3 border-t border-[#DCE1DA] dark:border-[#1F324D] space-y-1">
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                      {activeTranslationMeta.name}
                    </span>
                    <p
                      className={`${getTranslationStyleClass(
                        activeTranslationMeta
                      )} text-[#1E293B] dark:text-[#E2E8F0]`}
                      style={{
                        fontSize: `${translationFontPx}px`,
                        lineHeight: activeTranslationMeta.isRtl ? 2.1 : 1.65
                      }}
                      dir={activeTranslationMeta.isRtl ? 'rtl' : 'ltr'}
                      lang={activeTranslationMeta.language}
                    >
                      {verse[selectedTranslation]}
                    </p>
                  </div>
                )}
              </NoorCard>
              </div>
            );
          })}
        </div>

        {layoutMode === 'verse_by_verse' && readerVerses.length > 0 && (
          <div className="flex items-center justify-between gap-4 pt-2">
            <NoorButton
              variant="outline"
              disabled={singleVerseIndex <= 0}
              onClick={() => {
                const nextIdx = Math.max(0, singleVerseIndex - 1);
                setSingleVerseIndex(nextIdx);
                const v = readerVerses[nextIdx];
                if (v) {
                  setActiveSurahNumber(v.surah);
                  setSelectedAyahNumber(v.ayah);
                  persistProgress({
                    lastSurah: v.surah,
                    lastAyah: v.ayah,
                    lastJuz: v.juz,
                    lastPage: v.page,
                    scrollOffsetPx: 0,
                    readerMode: 'verse_by_verse'
                  });
                }
              }}
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{strings.previousAyah}</span>
            </NoorButton>
            <span className="text-sm tabular-nums text-[#475569] dark:text-[#94A3B8]">
              {singleVerseIndex + 1} / {readerVerses.length}
            </span>
            <NoorButton
              variant="primary"
              disabled={singleVerseIndex >= readerVerses.length - 1}
              onClick={() => {
                const nextIdx = Math.min(readerVerses.length - 1, singleVerseIndex + 1);
                setSingleVerseIndex(nextIdx);
                const v = readerVerses[nextIdx];
                if (v) {
                  setActiveSurahNumber(v.surah);
                  setSelectedAyahNumber(v.ayah);
                  persistProgress({
                    lastSurah: v.surah,
                    lastAyah: v.ayah,
                    lastJuz: v.juz,
                    lastPage: v.page,
                    scrollOffsetPx: 0,
                    readerMode: 'verse_by_verse'
                  });
                }
              }}
            >
              <span>{strings.nextAyah}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </NoorButton>
          </div>
        )}
          </>
        )}
      </div>
    );
  }

  // Directory View (Surahs / Juz / Bookmarks + Search + Resume Reading)
  const resumeSurahMeta = dataset.surahs.find((s) => s.number === readingProgress.lastSurah);
  const baqarahAyah1 = dataset.verses.find((v) => v.surah === 2 && v.ayah === 1);
  const baqarahAyah2 = dataset.verses.find((v) => v.surah === 2 && v.ayah === 2);

  return (
    <div className="space-y-6">
      <NoorSectionHeader
        title="Al-Qur'an al-Kareem · القرآن الكريم"
        subtitle={`${dataset.metadata.totalSurahs} Surahs · ${dataset.metadata.totalJuz} Juz · ${dataset.metadata.totalVerses} Verses · 100% Free & Offline · Indo-Pak Script (${dataset.metadata.arabicEdition.fontName || 'DigitalKhatt IndoPak Regular'}, SIL OFL 1.1)`}
      />

      {/* Automatic Continue Reading & Continuous Mushaf Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <NoorCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] text-white border-[#1F324D]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E0B94C]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{readingProgress.hasSavedProgress ? 'Continue Reading' : 'Begin Quran Reading'}</span>
            </div>
            <p className="font-display text-lg font-semibold text-white">
              {resumeSurahMeta
                ? `${resumeSurahMeta.number}. ${resumeSurahMeta.englishName} (${resumeSurahMeta.nameArabic})`
                : '1. Al-Fatihah'}
            </p>
            <p className="text-xs text-[#CBD5E1] tabular-nums">
              {readingProgress.hasSavedProgress
                ? `Last read ${readingProgress.lastSurah}:${readingProgress.lastAyah} · Juz ${readingProgress.lastJuz} · Ref. Page ${readingProgress.lastPage}`
                : 'Starts from Surah Al-Fatihah (Ref. Page 1) and saves your place automatically'}
            </p>
          </div>
          <NoorButton variant="primary" onClick={openQuranReaderResume}>
            <span>{readingProgress.hasSavedProgress ? 'Continue Reading' : 'Open Mushaf'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </NoorButton>
        </NoorCard>

        <NoorCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#C59B27]/60 bg-[#FBF5E4] dark:bg-[#102036]">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#9E7812] dark:text-[#E0B94C]">
              Visual Prototype · 13-Line Indo-Pak Style
            </span>
            <p className="font-display text-lg font-semibold text-[#0A1628] dark:text-white">
              Al-Baqarah Opening Page (Ref. Page 2)
            </p>
            <p className="font-indopak text-base text-[#0B6E4F] dark:text-[#A7F3D0]" dir="rtl" lang="ar">
              {baqarahAyah1 && baqarahAyah2 ? `${baqarahAyah1.ar} ${baqarahAyah2.ar}` : ''}
            </p>
          </div>
          <NoorButton variant="secondary" onClick={() => openMushafPage(2, 0, false)}>
            <span>Open Al-Baqarah</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </NoorButton>
        </NoorCard>
      </div>

      {/* Search & Browse Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Surah name, number (36), verse ref (2:255), English, Urdu, or Arabic..."
            className="w-full min-h-[48px] ps-11 pe-4 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] text-sm text-[#0A1628] dark:text-white focus-visible:outline-2 focus-visible:outline-[#C59B27]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D] self-start">
          {(
            [
              { id: 'surahs', label: `Surahs (${dataset.surahs.length})` },
              { id: 'juz', label: `Juz (${dataset.juzList.length})` },
              { id: 'bookmarks', label: `Bookmarks (${bookmarks.length})` }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBrowseTab(tab.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                browseTab === tab.id
                  ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verse Search Results (shown when user searches >= 2 chars) */}
      {searchQuery.trim().length >= 2 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#0A1628] dark:text-white tabular-nums">
            Verse Matches ({matchedVerses.length})
          </h3>
          {matchedVerses.length === 0 ? (
            <NoorCard>
              <NoorEmptyState
                title="No verses matched your query"
                description="Try a Surah number (e.g. 36), a verse reference (e.g. 2:255), or an English/Urdu/Arabic keyword."
              />
            </NoorCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedVerses.slice(0, 10).map((verse) => (
                <NoorCard key={`match_${verse.id}`} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9E7812] dark:text-[#E0B94C] tabular-nums">
                    <span>
                      Quran {verse.surah}:{verse.ayah} · Juz {verse.juz}
                    </span>
                    <button
                      type="button"
                      onClick={() => openSurah(verse.surah, verse.ayah)}
                      className="font-semibold text-[#0B6E4F] dark:text-[#34D399] hover:underline cursor-pointer"
                    >
                      Open Verse
                    </button>
                  </div>
                  <p className="font-indopak text-xl text-right text-[#0A1628] dark:text-white" dir="rtl" lang="ar">
                    {verse.ar}
                  </p>
                  {translationVisible && (
                    <p
                      className={`text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2 ${getTranslationStyleClass(
                        activeTranslationMeta
                      )}`}
                      dir={activeTranslationMeta.isRtl ? 'rtl' : 'ltr'}
                      lang={activeTranslationMeta.language}
                    >
                      {verse[selectedTranslation]}
                    </p>
                  )}
                </NoorCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Directory Tab Content */}
      {browseTab === 'surahs' && (
        filteredSurahs.length === 0 ? (
          <NoorCard>
            <NoorEmptyState
              title="No Surahs found"
              description={`No Surah matched "${searchQuery}".`}
              action={
                <NoorButton variant="outline" onClick={() => setSearchQuery('')}>
                  Clear Search
                </NoorButton>
              }
            />
          </NoorCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSurahs.map((surah) => (
              <button
                key={surah.number}
                type="button"
                onClick={() => openSurah(surah.number, 1)}
                className="text-start rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] hover:border-[#0B6E4F] dark:hover:border-[#14966D] p-5 transition-colors cursor-pointer flex items-center justify-between gap-4 min-h-[96px]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D] text-[#0B6E4F] dark:text-[#E0B94C] font-mono-tabular text-sm font-semibold flex items-center justify-center shrink-0">
                    {surah.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-base text-[#0A1628] dark:text-white truncate">
                      {surah.englishName}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                      {surah.englishNameTranslation} · {surah.numberOfAyahs} Ayahs
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      {surah.revelationType} · Juz {surah.juzStart}
                      {surah.juzEnd !== surah.juzStart ? `–${surah.juzEnd}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-arabic text-xl text-[#9E7812] dark:text-[#E0B94C] shrink-0" dir="rtl" lang="ar">
                  {surah.nameArabic}
                </span>
              </button>
            ))}
          </div>
        )
      )}

      {browseTab === 'juz' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataset.juzList.map((juz) => (
            <button
              key={juz.juz}
              type="button"
              onClick={() => openJuz(juz.juz)}
              className="text-start rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] hover:border-[#0B6E4F] dark:hover:border-[#14966D] p-5 transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-semibold text-[#0A1628] dark:text-white tabular-nums">
                  Juz {juz.juz}
                </span>
                <span className="font-arabic text-base text-[#9E7812] dark:text-[#E0B94C]" dir="rtl" lang="ar">
                  {juz.startSurahNameAr}
                </span>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {juz.startSurahNameEn} ({juz.startSurah}:{juz.startAyah}) → {juz.endSurah}:{juz.endAyah}
              </p>
              <p className="text-xs text-[#0B6E4F] dark:text-[#34D399] font-medium tabular-nums">
                {juz.verseCount} verses
              </p>
            </button>
          ))}
        </div>
      )}

      {browseTab === 'bookmarks' && (
        bookmarks.length === 0 ? (
          <NoorCard>
            <NoorEmptyState
              title="No saved bookmarks yet"
              description="Open any Surah or Juz and tap the bookmark icon on a verse to save it offline here."
            />
          </NoorCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarks.map((bm) => (
              <NoorCard
                key={`${bm.surah}_${bm.ayah}`}
                className="flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-[#0A1628] dark:text-white tabular-nums">
                    {bm.surahNameEn} · {bm.surah}:{bm.ayah}
                  </p>
                  <p className="font-arabic text-lg text-[#9E7812] dark:text-[#E0B94C]" dir="rtl" lang="ar">
                    {bm.surahNameAr}
                  </p>
                </div>
                <NoorButton variant="primary" onClick={() => openSurah(bm.surah, bm.ayah)}>
                  Read
                </NoorButton>
              </NoorCard>
            ))}
          </div>
        )
      )}
    </div>
  );
}
