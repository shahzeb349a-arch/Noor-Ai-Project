import React from 'react';
import { BookOpen, Code2, Home, Layers, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import type { LanguageCode, NavSection, ThemeMode } from '../model/types';
import type { UiStrings } from '../i18n/translations';

interface NoorShellProps {
  currentSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  strings: UiStrings;
  children: React.ReactNode;
}

const CREST_IMAGE_PATH = '/src/assets/images/noor_crest_emblem_1796791373422.jpg';

export function NoorShell({
  currentSection,
  onSelectSection,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  strings,
  children
}: NoorShellProps) {
  const navItems: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: strings.navDashboard, icon: Home },
    { id: 'quran', label: strings.navQuran, icon: BookOpen },
    { id: 'modules', label: strings.navModules, icon: Layers },
    { id: 'accessibility', label: strings.navAccessibility, icon: SlidersHorizontal },
    { id: 'architecture', label: strings.navArchitecture, icon: Code2 }
  ];

  const cycleLanguage = () => {
    const order: LanguageCode[] = ['en', 'ur', 'ar'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    onChangeLanguage(next);
  };

  const languageShortLabel = language === 'en' ? 'EN' : language === 'ur' ? 'اردو' : 'عربي';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9]">
      {/* Tablet & Desktop Adaptive Navigation Sidebar / Rail */}
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col justify-between border-e border-[#DCE1DA] dark:border-[#1F324D] bg-[#0A1628] text-[#F1F5F9] sticky top-0 h-screen">
        <div className="p-4 lg:p-6">
          <div className="flex items-center gap-3 pb-6 border-b border-[#1F324D]">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#10223D] shrink-0 border border-[#C59B27]/40 flex items-center justify-center">
              <img
                src={CREST_IMAGE_PATH}
                alt="NOOR AI geometric emblem"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden lg:block min-w-0">
              <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap block">
                {strings.brandName}
              </span>
            </div>
          </div>

          <nav className="mt-6 flex flex-col gap-2" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[48px] w-full flex items-center justify-center lg:justify-start gap-3 px-3 lg:px-4 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B94C] ${
                    active
                      ? 'bg-[#0B6E4F] text-white'
                      : 'text-[#CBD5E1] hover:bg-[#10223D] hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="hidden lg:inline whitespace-nowrap truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 lg:p-6 border-t border-[#1F324D] flex flex-col gap-2">
          <div className="flex flex-col lg:flex-row items-center gap-2">
            <button
              type="button"
              onClick={cycleLanguage}
              className="min-h-[44px] w-full flex items-center justify-center gap-2 px-3 rounded-xl bg-[#10223D] hover:bg-[#1A3154] text-xs font-semibold text-[#E0B94C] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B94C]"
              aria-label="Switch interface language"
            >
              <span>{languageShortLabel}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#10223D] hover:bg-[#1A3154] text-[#F1F5F9] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B94C]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#E0B94C]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#CBD5E1]" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="hidden lg:block text-[11px] text-[#94A3B8] text-center pt-1">
            {strings.offlineReadyLabel} · {strings.freeForeverLabel}
          </p>
        </div>
      </aside>

      {/* Mobile Compact Header (Strict 3-zone simplicity, <= 52px tall) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] px-4 flex items-center justify-between gap-4 border-b border-[#DCE1DA] dark:border-[#1F324D] bg-white/95 dark:bg-[#0A1628]/95 backdrop-blur-md">
        <span className="font-display text-lg font-semibold text-[#0A1628] dark:text-white whitespace-nowrap shrink-0">
          {strings.brandName}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleLanguage}
            className="min-h-[40px] px-3 rounded-lg bg-[#F0F2EE] dark:bg-[#10223D] text-xs font-semibold text-[#0B6E4F] dark:text-[#E0B94C] whitespace-nowrap cursor-pointer"
            aria-label="Switch language"
          >
            {languageShortLabel}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[#F0F2EE] dark:bg-[#10223D] text-[#0A1628] dark:text-[#F1F5F9] cursor-pointer"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#E0B94C]" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 min-w-0 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (56px, staying under 15% combined sticky height) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t border-[#DCE1DA] dark:border-[#1F324D] bg-white/95 dark:bg-[#0A1628]/95 backdrop-blur-md grid grid-cols-5 items-center px-1"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'text-[#0B6E4F] dark:text-[#E0B94C] font-semibold'
                  : 'text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
