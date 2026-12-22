import React, { useEffect, useState } from 'react';
import type { LanguageCode, NavSection, TextScale, ThemeMode } from './core/model/types';
import { UI_STRINGS, isRtlLanguage } from './core/i18n/translations';
import { NoorShell } from './core/navigation/NoorShell';
import { DashboardView } from './features/dashboard/DashboardView';
import { QuranView } from './features/quran/QuranView';
import { ModulesView } from './features/modules/ModulesView';
import { AccessibilityView } from './features/accessibility/AccessibilityView';
import { AndroidArchitectureView } from './features/architecture/AndroidArchitectureView';

const STORAGE_LANG_KEY = 'noor_lang_v1';
const STORAGE_THEME_KEY = 'noor_theme_v1';
const STORAGE_SCALE_KEY = 'noor_text_scale_v1';

export default function App() {
  const [section, setSection] = useState<NavSection>('dashboard');

  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'ur' || saved === 'ar' || saved === 'en' ? saved : 'en';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  const [textScale, setTextScale] = useState<TextScale>(() => {
    const saved = localStorage.getItem(STORAGE_SCALE_KEY);
    return saved === 'large' || saved === 'elderly' || saved === 'standard' ? saved : 'standard';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = isRtlLanguage(language) ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_LANG_KEY, language);
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const multiplier = textScale === 'elderly' ? '1.3' : textScale === 'large' ? '1.15' : '1';
    document.documentElement.style.setProperty('--noor-scale', multiplier);
    localStorage.setItem(STORAGE_SCALE_KEY, textScale);
  }, [textScale]);

  const strings = UI_STRINGS[language];

  return (
    <NoorShell
      currentSection={section}
      onSelectSection={setSection}
      language={language}
      onChangeLanguage={setLanguage}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      strings={strings}
    >
      {section === 'dashboard' && (
        <DashboardView language={language} strings={strings} onOpenQuran={() => setSection('quran')} />
      )}
      {section === 'quran' && <QuranView language={language} strings={strings} />}
      {section === 'modules' && <ModulesView language={language} strings={strings} />}
      {section === 'accessibility' && (
        <AccessibilityView
          language={language}
          onChangeLanguage={setLanguage}
          theme={theme}
          onChangeTheme={setTheme}
          textScale={textScale}
          onChangeTextScale={setTextScale}
          strings={strings}
        />
      )}
      {section === 'architecture' && <AndroidArchitectureView strings={strings} />}
    </NoorShell>
  );
}
