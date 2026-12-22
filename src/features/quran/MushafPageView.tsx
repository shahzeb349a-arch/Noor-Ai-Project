import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  X
} from 'lucide-react';
import type {
  QuranBookmark,
  QuranDataset,
  QuranTranslationInfo,
  QuranTranslationKey,
  QuranTranslationLanguage,
  QuranVerseFull
} from '../../core/model/types';
import {
  CANONICAL_BISMILLAH,
  TOTAL_REFERENCE_PAGES,
  TRANSLATION_CATALOG,
  getMushafPageMetadata,
  splitBismillahPrefix
} from '../../core/data/quranRepository';

export interface MushafScrollProgressPayload {
  pageNumber: number;
  surah: number;
  ayah: number;
  juz: number;
  scrollOffsetPx: number;
}

interface MushafPageViewProps {
  dataset: QuranDataset;
  initialPageNumber: number;
  initialScrollOffsetPx: number;
  initialVerseKey?: string | null;
  restoreKey: number;
  isFullPage: boolean;
  onToggleFullPage: () => void;
  arabicFontPx: number;
  onChangeArabicFontPx: (nextPx: number) => void;
  selectedTranslation: QuranTranslationKey;
  onSelectTranslationLanguage: (lang: QuranTranslationLanguage) => void;
  onSelectTranslation: (key: QuranTranslationKey) => void;
  bookmarks: QuranBookmark[];
  onToggleBookmark: (verse: QuranVerseFull) => void;
  playingVerseId: number | null;
  onToggleAudio: (verse: QuranVerseFull) => void;
  onCommitScrollProgress: (payload: MushafScrollProgressPayload) => void;
}

const TRANSLATION_LANGUAGES: Array<{ id: QuranTranslationLanguage; label: string }> = [
  { id: 'ur', label: 'اردو · Urdu' },
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية · تفسير' }
];

export function createInitialPageWindow(anchorPage: number): {
  startPage: number;
  endPage: number;
} {
  const clamped = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, anchorPage));
  return {
    startPage: Math.max(1, clamped - 1),
    endPage: Math.min(TOTAL_REFERENCE_PAGES, clamped + 2)
  };
}

function IslamicCornerOrnament({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`w-7 h-7 sm:w-8 sm:h-8 pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 38V14C2 7.37258 7.37258 2 14 2H38"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7 38V16C7 11.0294 11.0294 7 16 7H38"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      <path
        d="M12 12L18 9L15 15L21 18L15 21L12 15L9 18L12 12Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </svg>
  );
}

interface SingleMushafSheetProps {
  dataset: QuranDataset;
  pageNumber: number;
  mushafFontPx: number;
  mushafLinePx: number;
  thirteenLineHeightPx: number;
  isFullPage: boolean;
  selectedVerseKey: string | null;
  onSelectVerse: (verse: QuranVerseFull) => void;
  onOpenVerseTranslation: (verse: QuranVerseFull) => void;
}

const SingleMushafSheet = React.memo(function SingleMushafSheet({
  dataset,
  pageNumber,
  mushafFontPx,
  mushafLinePx,
  thirteenLineHeightPx,
  isFullPage,
  selectedVerseKey,
  onSelectVerse,
  onOpenVerseTranslation
}: SingleMushafSheetProps) {
  const pageMeta = useMemo(
    () => getMushafPageMetadata(dataset, pageNumber),
    [dataset, pageNumber]
  );

  const surahSections = useMemo(() => {
    const sections: Array<{
      surahNumber: number;
      startsHere: boolean;
      verses: QuranVerseFull[];
    }> = [];
    for (const verse of pageMeta.verses) {
      const last = sections[sections.length - 1];
      if (!last || last.surahNumber !== verse.surah) {
        sections.push({
          surahNumber: verse.surah,
          startsHere: verse.ayah === 1,
          verses: [verse]
        });
      } else {
        last.verses.push(verse);
      }
    }
    return sections;
  }, [pageMeta.verses]);

  const primarySurah = pageMeta.surahsOnPage[0];
  const juzLabel =
    pageMeta.juzNumbers.length > 1
      ? `Juz ${pageMeta.juzNumbers[0]}–${pageMeta.juzNumbers[pageMeta.juzNumbers.length - 1]}`
      : `Juz ${pageMeta.juzNumbers[0] ?? 1}`;

  return (
    <article
      data-mushaf-page={pageMeta.pageNumber}
      aria-label={`Indo-Pak Mushaf Visual Prototype Reference Page ${pageMeta.pageNumber}`}
      className="w-full max-w-xl mx-auto rounded-lg bg-[#F5EAD0] dark:bg-[#101F33] p-2 sm:p-3.5 border border-[#B8922E]/60 dark:border-[#C59B27]/40 shadow-sm"
    >
      <div className="relative rounded border-2 border-[#0B6E4F] dark:border-[#228B68] bg-[#FCF7E8] dark:bg-[#0B1626] p-1 sm:p-1.5">
        <div className="relative border border-[#B8922E] dark:border-[#C59B27]/70 px-3 sm:px-5 pt-3 pb-3">
          <IslamicCornerOrnament className="absolute top-1 left-1 text-[#0B6E4F] dark:text-[#C59B27]" />
          <IslamicCornerOrnament className="absolute top-1 right-1 rotate-90 text-[#0B6E4F] dark:text-[#C59B27]" />
          <IslamicCornerOrnament className="absolute bottom-1 right-1 rotate-180 text-[#0B6E4F] dark:text-[#C59B27]" />
          <IslamicCornerOrnament className="absolute bottom-1 left-1 -rotate-90 text-[#0B6E4F] dark:text-[#C59B27]" />

          {/* Running Top Margin Header */}
          <header className="flex items-center justify-between gap-2 px-5 pb-2 border-b border-[#B8922E]/40 dark:border-[#C59B27]/30 text-xs text-[#6B4F0D] dark:text-[#E0B94C]">
            <span className="font-semibold tabular-nums truncate">{juzLabel}</span>
            <span className="text-[11px] text-[#0B6E4F] dark:text-[#A7F3D0] font-medium truncate">
              Visual Prototype · 13-Line Style
            </span>
            <span className="font-arabic font-semibold text-sm truncate" dir="rtl" lang="ar">
              {primarySurah ? primarySurah.nameArabic : ''}
            </span>
          </header>

          {/* 13-Line Ruled Manuscript Body */}
          <div
            className="mt-2 py-2 flex flex-col justify-start"
            style={{
              minHeight: `${Math.min(thirteenLineHeightPx, isFullPage ? 620 : 540)}px`,
              backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${mushafLinePx - 1}px, rgba(184, 146, 46, 0.14) ${mushafLinePx - 1}px, rgba(184, 146, 46, 0.14) ${mushafLinePx}px)`
            }}
          >
            {surahSections.map((section) => {
              const surahMeta = dataset.surahs.find((s) => s.number === section.surahNumber);
              return (
                <div key={`sec_${pageMeta.pageNumber}_${section.surahNumber}`} className="space-y-1.5">
                  {section.startsHere && surahMeta && (
                    <div className="my-1 py-1.5 px-3 border-y-2 border-[#0B6E4F]/70 dark:border-[#C59B27]/60 bg-[#F2E6C5]/80 dark:bg-[#132640] flex items-center justify-between gap-2 text-center">
                      <span className="text-[11px] font-medium text-[#5C4409] dark:text-[#CBD5E1] tabular-nums">
                        {surahMeta.revelationType}
                      </span>
                      <span
                        className="font-arabic text-lg sm:text-xl font-bold text-[#0B6E4F] dark:text-[#E0B94C]"
                        dir="rtl"
                        lang="ar"
                      >
                        {surahMeta.nameArabic}
                      </span>
                      <span className="text-[11px] font-medium text-[#5C4409] dark:text-[#CBD5E1] tabular-nums">
                        {surahMeta.numberOfAyahs} Ayahs
                      </span>
                    </div>
                  )}

                  {section.startsHere &&
                    section.surahNumber !== 1 &&
                    section.surahNumber !== 9 && (
                      <p
                        className="font-indopak text-center text-[#0B6E4F] dark:text-[#E0B94C] py-0.5"
                        style={{
                          fontSize: `${Math.max(20, mushafFontPx - 2)}px`,
                          lineHeight: 1.85
                        }}
                        dir="rtl"
                        lang="ar"
                      >
                        {CANONICAL_BISMILLAH}
                      </p>
                    )}

                  {/* Continuous Centered Indo-Pak Arabic Text (no verse cards; letter joining preserved) */}
                  <p
                    className="font-indopak text-center text-[#121923] dark:text-[#F6EFDC] px-1"
                    style={{
                      fontSize: `${mushafFontPx}px`,
                      lineHeight: `${mushafLinePx}px`
                    }}
                    dir="rtl"
                    lang="ar"
                  >
                    {section.verses.map((verse, idx) => {
                      const split = splitBismillahPrefix(verse.surah, verse.ayah, verse.ar);
                      const vKey = `${verse.surah}:${verse.ayah}`;
                      const isSelected = selectedVerseKey === vKey;
                      return (
                        <span
                          key={verse.id}
                          data-verse-key={vKey}
                          onClick={() => onSelectVerse(verse)}
                          onDoubleClick={() => onOpenVerseTranslation(verse)}
                          title={`Select Quran ${verse.surah}:${verse.ayah}`}
                          className={`cursor-pointer rounded transition-colors ${
                            isSelected
                              ? 'bg-[#E3F2EC]/85 dark:bg-[#193554] text-[#084C37] dark:text-[#FFF7D6]'
                              : 'hover:bg-[#EFE2BF]/60 dark:hover:bg-[#142942]'
                          }`}
                        >
                          {split.verseText}
                          {idx < section.verses.length - 1 ? ' ' : ''}
                        </span>
                      );
                    })}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Bottom Margin: Verified Reference Page Number & Honest Prototype Label */}
          <footer className="mt-2 pt-2 px-5 border-t border-[#B8922E]/40 dark:border-[#C59B27]/30 text-center space-y-0.5">
            <div className="flex items-center justify-center gap-3 text-xs font-semibold text-[#6B4F0D] dark:text-[#E0B94C] tabular-nums">
              <span>Ref. Page {pageMeta.pageNumber} / {pageMeta.totalPages}</span>
              {primarySurah && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{primarySurah.englishName}</span>
                </>
              )}
            </div>
            <p className="text-[11px] leading-snug text-[#645538] dark:text-[#94A3B8]">
              Visual prototype (13-line Indo-Pak style) using verified 604-page reference data.
            </p>
          </footer>
        </div>
      </div>
    </article>
  );
});

export function MushafPageView({
  dataset,
  initialPageNumber,
  initialScrollOffsetPx,
  initialVerseKey = null,
  restoreKey,
  isFullPage,
  onToggleFullPage,
  arabicFontPx,
  onChangeArabicFontPx,
  selectedTranslation,
  onSelectTranslationLanguage,
  onSelectTranslation,
  bookmarks,
  onToggleBookmark,
  playingVerseId,
  onToggleAudio,
  onCommitScrollProgress
}: MushafPageViewProps) {
  const [pageWindow, setPageWindow] = useState(() =>
    createInitialPageWindow(initialPageNumber)
  );
  const [visiblePageNumber, setVisiblePageNumber] = useState(() =>
    Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, initialPageNumber))
  );
  const [trackedAyahRef, setTrackedAyahRef] = useState<{ surah: number; ayah: number }>(() => {
    if (initialVerseKey) {
      const [s, a] = initialVerseKey.split(':').map(Number);
      if (Number.isInteger(s) && Number.isInteger(a) && s >= 1 && a >= 1) {
        return { surah: s, ayah: a };
      }
    }
    const meta = getMushafPageMetadata(dataset, initialPageNumber);
    const first = meta.verses[0];
    return first ? { surah: first.surah, ayah: first.ayah } : { surah: 1, ayah: 1 };
  });

  // Translation stays strictly hidden by default in Mushaf mode.
  const [selectedVerseKey, setSelectedVerseKey] = useState<string | null>(initialVerseKey);
  const [translationSheetOpen, setTranslationSheetOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const prevScrollHeightBeforePrependRef = useRef<number | null>(null);
  const isPrependingRef = useRef(false);
  const isRestoringRef = useRef(true);
  const userInteractedRef = useRef(false);
  const restoreTargetRef = useRef({
    pageNumber: initialPageNumber,
    scrollOffsetPx: initialScrollOffsetPx,
    verseKey: initialVerseKey
  });
  restoreTargetRef.current = {
    pageNumber: initialPageNumber,
    scrollOffsetPx: initialScrollOffsetPx,
    verseKey: initialVerseKey
  };
  const lastHandledRestoreKeyRef = useRef<number | null>(null);
  const scrollDebounceTimerRef = useRef<number | null>(null);
  const latestComputedProgressRef = useRef<MushafScrollProgressPayload | null>(null);
  const onCommitRef = useRef(onCommitScrollProgress);
  onCommitRef.current = onCommitScrollProgress;

  // Reset window cleanly ONLY when caller mounts or explicitly increments restoreKey.
  useEffect(() => {
    if (lastHandledRestoreKeyRef.current === restoreKey) return;

    const target = restoreTargetRef.current;
    const safePage = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, target.pageNumber));
    isRestoringRef.current = true;
    userInteractedRef.current = false;
    isPrependingRef.current = false;
    prevScrollHeightBeforePrependRef.current = null;

    setPageWindow(createInitialPageWindow(safePage));
    setVisiblePageNumber(safePage);
    setSelectedVerseKey(target.verseKey ?? null);

    const meta = getMushafPageMetadata(dataset, safePage);
    let seedVerse = meta.verses[0];
    if (target.verseKey) {
      const match = meta.verses.find((v) => `${v.surah}:${v.ayah}` === target.verseKey);
      if (match) seedVerse = match;
    }
    if (seedVerse) {
      setTrackedAyahRef({ surah: seedVerse.surah, ayah: seedVerse.ayah });
      latestComputedProgressRef.current = {
        pageNumber: safePage,
        surah: seedVerse.surah,
        ayah: seedVerse.ayah,
        juz: seedVerse.juz,
        scrollOffsetPx: Math.max(0, target.scrollOffsetPx)
      };
    }
  }, [dataset, restoreKey]);

  const pageNumbers = useMemo(() => {
    const list: number[] = [];
    for (let p = pageWindow.startPage; p <= pageWindow.endPage; p++) {
      list.push(p);
    }
    return list;
  }, [pageWindow.startPage, pageWindow.endPage]);

  const applyExactRestoreScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return false;
    const targetPage = Math.max(1, Math.min(TOTAL_REFERENCE_PAGES, initialPageNumber));
    const pageEl = container.querySelector<HTMLElement>(`[data-mushaf-page="${targetPage}"]`);
    if (!pageEl || pageEl.offsetHeight < 80) return false;

    const containerRect = container.getBoundingClientRect();
    let computedTop = 0;

    if (initialScrollOffsetPx > 0) {
      const pageRect = pageEl.getBoundingClientRect();
      computedTop = container.scrollTop + (pageRect.top - containerRect.top) + initialScrollOffsetPx;
    } else if (initialVerseKey) {
      const verseEl = pageEl.querySelector<HTMLElement>(`[data-verse-key="${initialVerseKey}"]`);
      if (verseEl) {
        const verseRect = verseEl.getBoundingClientRect();
        const pageRect = pageEl.getBoundingClientRect();
        const verseOffsetInsidePage = Math.max(0, verseRect.top - pageRect.top);
        // If verse sits cleanly below page header, scroll near it; otherwise align page top.
        const targetOffset = verseOffsetInsidePage > 120 ? Math.max(0, verseOffsetInsidePage - 64) : 0;
        computedTop = container.scrollTop + (pageRect.top - containerRect.top) + targetOffset;
      } else {
        const pageRect = pageEl.getBoundingClientRect();
        computedTop = container.scrollTop + (pageRect.top - containerRect.top);
      }
    } else {
      const pageRect = pageEl.getBoundingClientRect();
      computedTop = container.scrollTop + (pageRect.top - containerRect.top);
    }

    container.style.scrollBehavior = 'auto';
    container.scrollTop = Math.max(0, Math.round(computedTop));
    return true;
  }, [initialPageNumber, initialScrollOffsetPx, initialVerseKey]);

  // Pre-paint synchronous restoration AND upward-prepend scroll compensation.
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (prevScrollHeightBeforePrependRef.current !== null) {
      const delta = container.scrollHeight - prevScrollHeightBeforePrependRef.current;
      if (delta > 0) {
        container.style.scrollBehavior = 'auto';
        container.scrollTop += delta;
      }
      prevScrollHeightBeforePrependRef.current = null;
      isPrependingRef.current = false;
    }

    if (isRestoringRef.current && lastHandledRestoreKeyRef.current !== restoreKey) {
      const applied = applyExactRestoreScroll();
      if (applied) {
        lastHandledRestoreKeyRef.current = restoreKey;
        const rafId = window.requestAnimationFrame(() => {
          if (!userInteractedRef.current) {
            applyExactRestoreScroll();
          }
          isRestoringRef.current = false;
        });
        return () => window.cancelAnimationFrame(rafId);
      }
    }
  }, [
    pageNumbers,
    initialPageNumber,
    initialScrollOffsetPx,
    initialVerseKey,
    restoreKey,
    applyExactRestoreScroll
  ]);

  // Re-align restored scroll position once custom Indo-Pak font finishes loading if user hasn't scrolled yet.
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && !userInteractedRef.current && !isRestoringRef.current) {
        applyExactRestoreScroll();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyExactRestoreScroll]);

  const expandDownward = useCallback(() => {
    setPageWindow((prev) => {
      if (prev.endPage >= TOTAL_REFERENCE_PAGES) return prev;
      return {
        ...prev,
        endPage: Math.min(TOTAL_REFERENCE_PAGES, prev.endPage + 4)
      };
    });
  }, []);

  const expandUpward = useCallback(() => {
    if (isPrependingRef.current || isRestoringRef.current) return;
    setPageWindow((prev) => {
      if (prev.startPage <= 1) return prev;
      const container = scrollContainerRef.current;
      if (container) {
        isPrependingRef.current = true;
        prevScrollHeightBeforePrependRef.current = container.scrollHeight;
      }
      return {
        ...prev,
        startPage: Math.max(1, prev.startPage - 3)
      };
    });
  }, []);

  // Expand window downward when user approaches bottom sentinel.
  useEffect(() => {
    const container = scrollContainerRef.current;
    const bottomEl = bottomSentinelRef.current;
    if (!container || !bottomEl || pageWindow.endPage >= TOTAL_REFERENCE_PAGES) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!isRestoringRef.current && entries.some((entry) => entry.isIntersecting)) {
          expandDownward();
        }
      },
      { root: container, rootMargin: '900px 0px' }
    );
    observer.observe(bottomEl);
    return () => observer.disconnect();
  }, [pageWindow.endPage, expandDownward]);

  // Expand window upward when user scrolls back up toward Page 1.
  useEffect(() => {
    const container = scrollContainerRef.current;
    const topEl = topSentinelRef.current;
    if (!container || !topEl || pageWindow.startPage <= 1) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!isRestoringRef.current && entries.some((entry) => entry.isIntersecting)) {
          expandUpward();
        }
      },
      { root: container, rootMargin: '700px 0px' }
    );
    observer.observe(topEl);
    return () => observer.disconnect();
  }, [pageWindow.startPage, expandUpward]);

  const computeCurrentPosition = useCallback((): MushafScrollProgressPayload | null => {
    const container = scrollContainerRef.current;
    if (!container) return null;
    const containerRect = container.getBoundingClientRect();
    const pageEls = container.querySelectorAll<HTMLElement>('[data-mushaf-page]');
    if (pageEls.length === 0) return null;

    const anchorY = containerRect.top + Math.min(96, containerRect.height * 0.18);
    let activeEl: HTMLElement = pageEls[pageEls.length - 1];
    for (const el of pageEls) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > anchorY) {
        activeEl = el;
        break;
      }
    }

    const pageNum = Number(activeEl.dataset.mushafPage) || 1;
    const activeRect = activeEl.getBoundingClientRect();
    const offsetWithinPage = Math.max(0, Math.round(containerRect.top - activeRect.top));
    const pageMeta = getMushafPageMetadata(dataset, pageNum);

    // Detect the exact Ayah currently crossing the reading anchor line inside the active page.
    let activeVerse: QuranVerseFull | undefined;
    const verseSpans = activeEl.querySelectorAll<HTMLElement>('[data-verse-key]');
    for (const span of verseSpans) {
      const sRect = span.getBoundingClientRect();
      if (sRect.bottom >= anchorY) {
        const key = span.dataset.verseKey;
        activeVerse = pageMeta.verses.find((v) => `${v.surah}:${v.ayah}` === key);
        if (activeVerse) break;
      }
    }
    if (!activeVerse) {
      activeVerse =
        (selectedVerseKey &&
          pageMeta.verses.find((v) => `${v.surah}:${v.ayah}` === selectedVerseKey)) ||
        pageMeta.verses[0];
    }

    if (!activeVerse) return null;
    return {
      pageNumber: pageNum,
      surah: activeVerse.surah,
      ayah: activeVerse.ayah,
      juz: activeVerse.juz,
      scrollOffsetPx: offsetWithinPage
    };
  }, [dataset, selectedVerseKey]);

  const handleContainerScroll = useCallback(() => {
    if (isRestoringRef.current) {
      return;
    }
    userInteractedRef.current = true;

    const container = scrollContainerRef.current;
    if (container) {
      const distToBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
      if (distToBottom < 1400 && pageWindow.endPage < TOTAL_REFERENCE_PAGES) {
        expandDownward();
      }
      if (container.scrollTop < 1100 && pageWindow.startPage > 1) {
        expandUpward();
      }
    }

    const pos = computeCurrentPosition();
    if (pos) {
      setVisiblePageNumber(pos.pageNumber);
      setTrackedAyahRef({ surah: pos.surah, ayah: pos.ayah });
      latestComputedProgressRef.current = pos;
    }

    if (scrollDebounceTimerRef.current !== null) {
      window.clearTimeout(scrollDebounceTimerRef.current);
    }
    scrollDebounceTimerRef.current = window.setTimeout(() => {
      const settled = computeCurrentPosition() || latestComputedProgressRef.current;
      if (settled) {
        setTrackedAyahRef({ surah: settled.surah, ayah: settled.ayah });
        latestComputedProgressRef.current = settled;
        onCommitRef.current(settled);
      }
      scrollDebounceTimerRef.current = null;
    }, 350);
  }, [
    computeCurrentPosition,
    expandDownward,
    expandUpward,
    pageWindow.endPage,
    pageWindow.startPage
  ]);

  // Flush saved position cleanly on pagehide, tab hide, and React unmount.
  useEffect(() => {
    const flushNow = () => {
      if (scrollDebounceTimerRef.current !== null) {
        window.clearTimeout(scrollDebounceTimerRef.current);
        scrollDebounceTimerRef.current = null;
      }
      const liveOrLatest = latestComputedProgressRef.current;
      if (liveOrLatest) {
        onCommitRef.current(liveOrLatest);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
      flushNow();
    };
  }, []);

  const visiblePageMeta = useMemo(
    () => getMushafPageMetadata(dataset, visiblePageNumber),
    [dataset, visiblePageNumber]
  );

  const selectedVerse: QuranVerseFull | null = useMemo(() => {
    if (selectedVerseKey) {
      const [sStr, aStr] = selectedVerseKey.split(':');
      const sNum = Number(sStr);
      const aNum = Number(aStr);
      const exact = dataset.verses.find((v) => v.surah === sNum && v.ayah === aNum);
      if (exact) return exact;
    }
    return (
      visiblePageMeta.verses.find(
        (v) => v.surah === trackedAyahRef.surah && v.ayah === trackedAyahRef.ayah
      ) ||
      visiblePageMeta.verses[0] ||
      null
    );
  }, [dataset.verses, selectedVerseKey, trackedAyahRef, visiblePageMeta.verses]);

  const handleSelectVerse = useCallback((verse: QuranVerseFull) => {
    userInteractedRef.current = true;
    setSelectedVerseKey(`${verse.surah}:${verse.ayah}`);
    setTrackedAyahRef({ surah: verse.surah, ayah: verse.ayah });

    let offsetWithinPage = latestComputedProgressRef.current?.scrollOffsetPx ?? 0;
    const container = scrollContainerRef.current;
    if (container) {
      const pageEl = container.querySelector<HTMLElement>(`[data-mushaf-page="${verse.page}"]`);
      if (pageEl) {
        offsetWithinPage = Math.max(
          0,
          Math.round(container.getBoundingClientRect().top - pageEl.getBoundingClientRect().top)
        );
      }
    }

    const payload: MushafScrollProgressPayload = {
      pageNumber: verse.page,
      surah: verse.surah,
      ayah: verse.ayah,
      juz: verse.juz,
      scrollOffsetPx: offsetWithinPage
    };
    latestComputedProgressRef.current = payload;
    onCommitRef.current(payload);
  }, []);

  const handleOpenTranslationForVerse = useCallback(
    (verse: QuranVerseFull) => {
      handleSelectVerse(verse);
      setTranslationSheetOpen(true);
    },
    [handleSelectVerse]
  );

  const activeTranslationMeta: QuranTranslationInfo =
    TRANSLATION_CATALOG.find((t) => t.id === selectedTranslation) || TRANSLATION_CATALOG[0];
  const editionsForLanguage = TRANSLATION_CATALOG.filter(
    (t) => t.language === activeTranslationMeta.language
  );

  const mushafFontPx = Math.max(20, Math.min(44, arabicFontPx));
  const mushafLinePx = Math.round(mushafFontPx * 1.9);
  const thirteenLineHeightPx = mushafLinePx * 13;

  const selectedBookmark = selectedVerse
    ? bookmarks.some((b) => b.surah === selectedVerse.surah && b.ayah === selectedVerse.ayah)
    : false;

  const currentJuzDisplay =
    visiblePageMeta.juzNumbers[0] ?? selectedVerse?.juz ?? 1;
  const currentSurahDisplay = visiblePageMeta.surahsOnPage[0]?.englishName ?? 'Al-Qur’an';

  const outerContainerClass = isFullPage
    ? 'fixed inset-0 z-50 bg-[#EFE6CF] dark:bg-[#07101D] flex flex-col px-2 py-2 sm:p-4'
    : 'space-y-3';

  return (
    <div className={outerContainerClass}>
      {/* Compact Sticky Toolbar: Zero Next/Prev Page Buttons, Live Surah:Ayah, Zoom, Translation & Full-Page */}
      <div className="w-full max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-2 px-1 shrink-0">
        <div
          data-testid="mushaf-status-bar"
          className="flex items-center gap-2 text-xs font-semibold text-[#6B4F0D] dark:text-[#E0B94C] tabular-nums"
        >
          <span>
            {currentSurahDisplay} ({trackedAyahRef.surah}:{trackedAyahRef.ayah}) · Juz {currentJuzDisplay} · Ref. Page {visiblePageNumber} / {TOTAL_REFERENCE_PAGES}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Arabic Zoom Controls */}
          <div className="inline-flex items-center rounded-xl border border-[#C59B27]/50 bg-[#FBF5E4] dark:bg-[#0F1D32]">
            <button
              type="button"
              onClick={() => onChangeArabicFontPx(Math.max(20, arabicFontPx - 2))}
              aria-label="Zoom out Arabic text"
              className="min-h-[40px] min-w-[38px] flex items-center justify-center text-[#0A1628] dark:text-[#F4ECD8] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-semibold tabular-nums text-[#6B4F0D] dark:text-[#E0B94C]">
              {mushafFontPx}px
            </span>
            <button
              type="button"
              onClick={() => onChangeArabicFontPx(Math.min(44, arabicFontPx + 2))}
              aria-label="Zoom in Arabic text"
              className="min-h-[40px] min-w-[38px] flex items-center justify-center text-[#0A1628] dark:text-[#F4ECD8] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {selectedVerse && (
            <button
              type="button"
              onClick={() => setTranslationSheetOpen((v) => !v)}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                translationSheetOpen
                  ? 'border-[#0B6E4F] bg-[#0B6E4F] text-white'
                  : 'border-[#0B6E4F]/50 bg-[#FBF5E4] dark:bg-[#0F1D32] text-[#0B6E4F] dark:text-[#34D399]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {translationSheetOpen
                  ? 'Hide Translation'
                  : `Translation (${selectedVerse.surah}:${selectedVerse.ayah})`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFullPage}
            aria-label={isFullPage ? 'Exit full-page reading mode' : 'Enter full-page reading mode'}
            className="min-h-[40px] px-3 rounded-xl border border-[#C59B27]/50 bg-[#FBF5E4] dark:bg-[#0F1D32] text-[#7A5B0B] dark:text-[#E0B94C] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullPage ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exit Full</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Full Page</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Continuous Bidirectional Vertical Scroll Viewport (explicit scrollBehavior: auto prevents jump on restore/prepend) */}
      <div
        ref={scrollContainerRef}
        data-testid="mushaf-scroll-container"
        onScroll={handleContainerScroll}
        onWheel={() => {
          userInteractedRef.current = true;
        }}
        onTouchStart={() => {
          userInteractedRef.current = true;
        }}
        style={{ scrollBehavior: 'auto' }}
        className={`w-full overflow-y-auto overscroll-y-contain space-y-6 px-1 py-2 ${
          isFullPage ? 'flex-1' : 'h-[76vh] min-h-[520px] max-h-[820px]'
        }`}
      >
        <div ref={topSentinelRef} className="h-px w-full" aria-hidden="true" />

        {pageNumbers.map((pageNum) => (
          <SingleMushafSheet
            key={`mushaf_page_${pageNum}`}
            dataset={dataset}
            pageNumber={pageNum}
            mushafFontPx={mushafFontPx}
            mushafLinePx={mushafLinePx}
            thirteenLineHeightPx={thirteenLineHeightPx}
            isFullPage={isFullPage}
            selectedVerseKey={selectedVerseKey}
            onSelectVerse={handleSelectVerse}
            onOpenVerseTranslation={handleOpenTranslationForVerse}
          />
        ))}

        <div ref={bottomSentinelRef} className="h-4 w-full" aria-hidden="true" />
      </div>

      {/* Separate Optional Selected-Verse Translation Panel (Hidden by Default) */}
      {translationSheetOpen && selectedVerse && (
        <section
          aria-label={`Translation for Quran ${selectedVerse.surah}:${selectedVerse.ayah}`}
          className="w-full max-w-2xl mx-auto rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-white dark:bg-[#0F1D32] p-4 sm:p-5 space-y-3 shadow-sm shrink-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DCE1DA] dark:border-[#1F324D]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B6E4F] dark:text-[#34D399] tabular-nums">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>
                Quran {selectedVerse.surah}:{selectedVerse.ayah} · {activeTranslationMeta.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleAudio(selectedVerse)}
                className="min-h-[38px] px-3 rounded-lg border border-[#DCE1DA] dark:border-[#1F324D] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                {playingVerseId === selectedVerse.id ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{playingVerseId === selectedVerse.id ? 'Stop' : 'Listen'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedVerse)}
                className="min-h-[38px] px-3 rounded-lg border border-[#DCE1DA] dark:border-[#1F324D] text-xs font-medium text-[#9E7812] dark:text-[#E0B94C] inline-flex items-center gap-1 cursor-pointer"
              >
                <Bookmark
                  className="w-3.5 h-3.5"
                  fill={selectedBookmark ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{selectedBookmark ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTranslationSheetOpen(false)}
                aria-label="Close verse translation"
                className="min-h-[38px] min-w-[38px] rounded-lg border border-[#DCE1DA] dark:border-[#1F324D] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {visiblePageMeta.verses.map((v) => {
              const active =
                v.surah === selectedVerse.surah && v.ayah === selectedVerse.ayah;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVerse(v)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                    active
                      ? 'bg-[#0B6E4F] text-white'
                      : 'bg-[#F0F2EE] dark:bg-[#10223D] text-[#334155] dark:text-[#CBD5E1]'
                  }`}
                >
                  {v.surah}:{v.ayah}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TRANSLATION_LANGUAGES.map((langOpt) => (
              <button
                key={langOpt.id}
                type="button"
                onClick={() => onSelectTranslationLanguage(langOpt.id)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeTranslationMeta.language === langOpt.id
                    ? 'bg-[#0B6E4F] text-white'
                    : 'bg-[#F7F8F6] dark:bg-[#08111F] border border-[#DCE1DA] dark:border-[#1F324D] text-[#334155] dark:text-[#CBD5E1]'
                }`}
              >
                {langOpt.label}
              </button>
            ))}
            {editionsForLanguage.length > 1 &&
              editionsForLanguage.map((ed) => (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => onSelectTranslation(ed.id)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs border cursor-pointer ${
                    selectedTranslation === ed.id
                      ? 'border-[#C59B27] bg-[#FDF8EA] dark:bg-[#2A220D] text-[#7A5B0B] dark:text-[#F5D67B]'
                      : 'border-[#DCE1DA] dark:border-[#1F324D] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {ed.name}
                </button>
              ))}
          </div>

          <p
            className={`text-sm sm:text-base text-[#1E293B] dark:text-[#E2E8F0] ${
              activeTranslationMeta.language === 'ur'
                ? 'font-urdu text-right'
                : activeTranslationMeta.language === 'ar'
                  ? 'font-arabic text-right'
                  : 'text-left leading-relaxed'
            }`}
            dir={activeTranslationMeta.isRtl ? 'rtl' : 'ltr'}
            lang={activeTranslationMeta.language}
          >
            {selectedVerse[selectedTranslation]}
          </p>
        </section>
      )}
    </div>
  );
}
