import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { LanguageCode } from '../../core/model/types';
import type { UiStrings } from '../../core/i18n/translations';
import { SURAH_AL_FATIHAH, TASBEEH_PRESETS } from '../../core/data/offlineContent';
import { getApproximateHijriDate } from '../../core/data/offlineAstronomy';
import {
  NoorButton,
  NoorCard,
  NoorSectionHeader,
  NoorSourceLine
} from '../../core/ui/NoorComponents';
import { PrayerLocationCard } from './PrayerLocationCard';

interface DashboardViewProps {
  language: LanguageCode;
  strings: UiStrings;
  onOpenQuran?: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/noor_geometric_hero_1796791372536.jpg';
const STORAGE_TASBEEH_KEY = 'noor_tasbeeh_state_v1';
const STORAGE_BOOKMARK_KEY = 'noor_bookmarked_ayah_v1';

export function DashboardView({ language, strings, onOpenQuran }: DashboardViewProps) {
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  // Quran sample state
  const [ayahIndex, setAyahIndex] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_BOOKMARK_KEY);
    const parsed = saved ? Number(saved) : 0;
    return Number.isInteger(parsed) && parsed >= 0 && parsed < SURAH_AL_FATIHAH.length ? parsed : 0;
  });
  const [bookmarkedAyah, setBookmarkedAyah] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_BOOKMARK_KEY);
    const parsed = saved ? Number(saved) : 0;
    return Number.isInteger(parsed) && parsed >= 0 && parsed < SURAH_AL_FATIHAH.length ? parsed : 0;
  });
  const [showFullSurah, setShowFullSurah] = useState(false);
  const [showTransliteration, setShowTransliteration] = useState(true);

  // Tasbeeh state
  const [tasbeehState, setTasbeehState] = useState<{ presetIndex: number; count: number }>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TASBEEH_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { presetIndex?: number; count?: number };
        if (
          typeof parsed.presetIndex === 'number' &&
          typeof parsed.count === 'number' &&
          parsed.presetIndex >= 0 &&
          parsed.presetIndex < TASBEEH_PRESETS.length
        ) {
          return { presetIndex: parsed.presetIndex, count: parsed.count };
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
    return { presetIndex: 0, count: 0 };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_TASBEEH_KEY, JSON.stringify(tasbeehState));
  }, [tasbeehState]);

  const hijriDate = useMemo(() => getApproximateHijriDate(new Date()), []);
  const gregorianFormatted = useMemo(() => {
    const locale = language === 'ur' ? 'ur-PK' : language === 'ar' ? 'ar-SA' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  }, [language]);

  const activeVerse = SURAH_AL_FATIHAH[ayahIndex];
  const activePreset = TASBEEH_PRESETS[tasbeehState.presetIndex];
  const progressPercent = Math.min(100, Math.round((tasbeehState.count / activePreset.defaultTarget) * 100));

  const handleBookmarkCurrent = () => {
    setBookmarkedAyah(ayahIndex);
    localStorage.setItem(STORAGE_BOOKMARK_KEY, String(ayahIndex));
  };

  const isUrdu = language === 'ur';

  return (
    <div className="space-y-8">
      {/* Architectural Hero Greeting Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#0A1628] text-white">
        {!heroImageFailed && (
          <img
            src={HERO_IMAGE_PATH}
            alt="Carved emerald marble and satin gold Islamic geometric pattern"
            referrerPolicy="no-referrer"
            onError={() => setHeroImageFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#08111F]/95 via-[#0A1628]/85 to-[#064E3B]/75"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#E2E8F0]">
            <span className="tabular-nums">
              {hijriDate.day} {language === 'en' ? hijriDate.monthEn : hijriDate.monthAr} {hijriDate.year} AH
              <span aria-hidden="true"> · </span>
              {gregorianFormatted}
            </span>
            <span className="text-[#E0B94C] font-medium">
              {strings.offlineReadyLabel} · {strings.freeForeverLabel}
            </span>
          </div>

          <div className="max-w-3xl space-y-3">
            <p className="font-arabic text-2xl sm:text-3xl text-[#E0B94C]" dir="rtl">
              {strings.greetingSalam}
            </p>
            <h1
              className={`${
                isUrdu ? 'font-urdu text-2xl sm:text-4xl' : 'font-display text-2xl sm:text-4xl'
              } font-semibold tracking-tight text-white text-balance`}
            >
              {strings.heroTitle}
            </h1>
            <p
              className={`${
                isUrdu ? 'font-urdu text-base' : 'text-sm sm:text-base'
              } text-[#CBD5E1] leading-relaxed max-w-2xl`}
            >
              {strings.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Primary Two-Column Educational Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Offline Quran Reading Module Sample (7 cols) */}
        <NoorCard className="lg:col-span-7 space-y-5">
          <NoorSectionHeader
            title={strings.quranSectionTitle}
            subtitle={strings.quranSectionSubtitle}
            action={
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F0F2EE] dark:bg-[#10223D]">
                <button
                  type="button"
                  onClick={() => setShowFullSurah(false)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    !showFullSurah
                      ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {strings.viewVerseByVerse}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullSurah(true)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    showFullSurah
                      ? 'bg-white dark:bg-[#0A1628] text-[#0A1628] dark:text-white shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {strings.viewFullSurah}
                </button>
              </div>
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#DCE1DA] dark:border-[#1F324D]">
            <NoorSourceLine
              sourceType={activeVerse.sourceType}
              citation={showFullSurah ? 'Quran 1:1–7' : activeVerse.sourceCitation}
              strings={strings}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTransliteration((prev) => !prev)}
                className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#0B6E4F] dark:text-[#34D399] hover:bg-[#F0F2EE] dark:hover:bg-[#10223D] whitespace-nowrap cursor-pointer"
              >
                {strings.showTransliteration}: {showTransliteration ? 'ON' : 'OFF'}
              </button>
              {onOpenQuran && (
                <button
                  type="button"
                  onClick={onOpenQuran}
                  className="min-h-[40px] px-3 rounded-lg text-xs font-semibold bg-[#0B6E4F] text-white hover:bg-[#08583F] whitespace-nowrap cursor-pointer"
                >
                  Open All 114 Surahs
                </button>
              )}
            </div>
          </div>

          {!showFullSurah ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#F7F8F6] dark:bg-[#08111F] p-5 sm:p-6 border border-[#DCE1DA] dark:border-[#1F324D]">
                <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8] mb-3 tabular-nums">
                  <span>
                    Surah Al-Fatihah · {activeVerse.ayahNumber} / {SURAH_AL_FATIHAH.length}
                  </span>
                  <button
                    type="button"
                    onClick={handleBookmarkCurrent}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg hover:bg-white dark:hover:bg-[#10223D] text-[#9E7812] dark:text-[#E0B94C] font-medium cursor-pointer"
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={bookmarkedAyah === ayahIndex ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span>
                      {bookmarkedAyah === ayahIndex ? strings.bookmarkedVerse : strings.bookmarkVerse}
                    </span>
                  </button>
                </div>

                <p
                  className="font-indopak text-2xl sm:text-3xl text-[#0A1628] dark:text-[#F8FAFC] text-right leading-[2.3]"
                  dir="rtl"
                  lang="ar"
                >
                  {activeVerse.arabicUthmani}
                </p>

                {showTransliteration && (
                  <p className="mt-3 text-sm italic text-[#0B6E4F] dark:text-[#34D399]">
                    {activeVerse.transliteration}
                  </p>
                )}

                {language !== 'ar' && (
                  <p
                    className={`mt-3 ${
                      isUrdu ? 'font-urdu text-lg text-right' : 'text-base'
                    } text-[#1E293B] dark:text-[#CBD5E1] leading-relaxed`}
                    dir={isUrdu ? 'rtl' : 'ltr'}
                  >
                    {isUrdu ? activeVerse.translationUr : activeVerse.translationEn}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <NoorButton
                  variant="outline"
                  onClick={() =>
                    setAyahIndex((prev) => (prev - 1 + SURAH_AL_FATIHAH.length) % SURAH_AL_FATIHAH.length)
                  }
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  <span>{strings.previousAyah}</span>
                </NoorButton>

                <div className="flex items-center gap-1.5" role="group" aria-label="Select Ayah">
                  {SURAH_AL_FATIHAH.map((verse, idx) => (
                    <button
                      key={verse.ayahNumber}
                      type="button"
                      onClick={() => setAyahIndex(idx)}
                      className={`min-w-[36px] min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                        idx === ayahIndex
                          ? 'bg-[#0B6E4F] text-white'
                          : 'bg-[#F0F2EE] dark:bg-[#10223D] text-[#475569] dark:text-[#94A3B8] hover:text-[#0A1628] dark:hover:text-white'
                      }`}
                    >
                      {verse.ayahNumber}
                    </button>
                  ))}
                </div>

                <NoorButton
                  variant="primary"
                  onClick={() => setAyahIndex((prev) => (prev + 1) % SURAH_AL_FATIHAH.length)}
                >
                  <span>{strings.nextAyah}</span>
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </NoorButton>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE1DA] dark:divide-[#1F324D]">
              {SURAH_AL_FATIHAH.map((verse) => (
                <div key={verse.ayahNumber} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    <span>{verse.sourceCitation}</span>
                  </div>
                  <p
                    className="font-indopak text-2xl text-[#0A1628] dark:text-[#F8FAFC] text-right leading-[2.3]"
                    dir="rtl"
                    lang="ar"
                  >
                    {verse.arabicUthmani}
                  </p>
                  {showTransliteration && (
                    <p className="text-xs italic text-[#0B6E4F] dark:text-[#34D399]">
                      {verse.transliteration}
                    </p>
                  )}
                  {language !== 'ar' && (
                    <p
                      className={`${
                        isUrdu ? 'font-urdu text-base text-right' : 'text-sm'
                      } text-[#334155] dark:text-[#CBD5E1]`}
                    >
                      {isUrdu ? verse.translationUr : verse.translationEn}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </NoorCard>

        {/* Right Column: Digital Tasbeeh + Offline Prayer Times & Qibla (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Digital Tasbeeh Counter */}
          <NoorCard className="space-y-4">
            <NoorSectionHeader title={strings.tasbeehTitle} subtitle={strings.tasbeehSubtitle} />

            <div className="grid grid-cols-2 gap-2">
              {TASBEEH_PRESETS.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setTasbeehState({ presetIndex: idx, count: 0 })}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium text-start transition-colors cursor-pointer border ${
                    tasbeehState.presetIndex === idx
                      ? 'border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#A7F3D0]'
                      : 'border-[#DCE1DA] dark:border-[#1F324D] bg-transparent text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <span className="block truncate font-semibold">{preset.transliteration}</span>
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-[#F7F8F6] dark:bg-[#08111F] p-5 border border-[#DCE1DA] dark:border-[#1F324D] text-center space-y-2">
              <p className="font-arabic text-2xl sm:text-3xl text-[#0A1628] dark:text-white" dir="rtl">
                {activePreset.arabic}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                {language === 'ur'
                  ? activePreset.meaningUr
                  : language === 'ar'
                    ? activePreset.meaningAr
                    : activePreset.meaningEn}
              </p>
              <div className="pt-2">
                <p className="text-4xl font-display font-semibold tabular-nums text-[#0B6E4F] dark:text-[#34D399]">
                  {tasbeehState.count}
                  <span className="text-lg font-sans text-[#64748B] dark:text-[#94A3B8]">
                    {' '}
                    / {activePreset.defaultTarget}
                  </span>
                </p>
              </div>
              <div
                className="w-full h-2 rounded-full bg-[#DCE1DA] dark:bg-[#1F324D] overflow-hidden mt-2"
                role="progressbar"
                aria-valuenow={tasbeehState.count}
                aria-valuemin={0}
                aria-valuemax={activePreset.defaultTarget}
              >
                <div
                  className="h-full bg-[#0B6E4F] dark:bg-[#14966D] transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NoorButton
                variant="primary"
                size="large"
                className="flex-1"
                onClick={() =>
                  setTasbeehState((prev) => ({ ...prev, count: prev.count + 1 }))
                }
              >
                {strings.tapToCount}
              </NoorButton>
              <NoorButton
                variant="outline"
                size="large"
                onClick={() => setTasbeehState((prev) => ({ ...prev, count: 0 }))}
                aria-label={strings.resetCounter}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{strings.resetCounter}</span>
              </NoorButton>
            </div>
          </NoorCard>

          {/* Worldwide GPS & Offline Prayer Times + Qibla Compass */}
          <PrayerLocationCard language={language} strings={strings} />
        </div>
      </div>

      {/* Explicit Content Source Classification Strip */}
      <NoorCard className="space-y-4">
        <NoorSectionHeader title={strings.sourceLegendTitle} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              'QURAN_PRIMARY',
              'HADITH_VERIFIED',
              'SCHOLARLY_NOTE',
              'AI_EDUCATIONAL_GUIDANCE'
            ] as const
          ).map((type) => (
            <div
              key={type}
              className="rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] p-4 space-y-1.5"
            >
              <NoorSourceLine sourceType={type} strings={strings} />
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {strings.sourceDescriptions[type]}
              </p>
            </div>
          ))}
        </div>
      </NoorCard>
    </div>
  );
}
