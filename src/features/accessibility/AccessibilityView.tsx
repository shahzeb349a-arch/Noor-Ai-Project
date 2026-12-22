import React from 'react';
import { Globe, Moon, ShieldCheck, Sun, Type } from 'lucide-react';
import type { LanguageCode, TextScale, ThemeMode } from '../../core/model/types';
import type { UiStrings } from '../../core/i18n/translations';
import { NoorCard, NoorInfoCallout, NoorSectionHeader } from '../../core/ui/NoorComponents';
import { UpdateCenterCard } from './UpdateCenterCard';

interface AccessibilityViewProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  textScale: TextScale;
  onChangeTextScale: (scale: TextScale) => void;
  strings: UiStrings;
}

export function AccessibilityView({
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
  textScale,
  onChangeTextScale,
  strings
}: AccessibilityViewProps) {
  return (
    <div className="space-y-6">
      <NoorSectionHeader title={strings.accessibilityTitle} subtitle={strings.accessibilitySubtitle} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NoorCard className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0A1628] dark:text-white">
            <Globe className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399]" aria-hidden="true" />
            <span>{strings.languageSettingTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                { code: 'en', label: 'English', dirLabel: 'LTR' },
                { code: 'ur', label: 'اردو', dirLabel: 'RTL' },
                { code: 'ar', label: 'العربية', dirLabel: 'RTL' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`min-h-[56px] p-3.5 rounded-xl border text-start transition-colors cursor-pointer ${
                  language === opt.code
                    ? 'border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#A7F3D0]'
                    : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9]'
                }`}
              >
                <span className="block text-base font-semibold">{opt.label}</span>
                <span className="block text-xs opacity-80 mt-0.5">{opt.dirLabel}</span>
              </button>
            ))}
          </div>
        </NoorCard>

        <NoorCard className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0A1628] dark:text-white">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#E0B94C]" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4 text-[#9E7812]" aria-hidden="true" />
            )}
            <span>{strings.themeSettingTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`min-h-[56px] px-4 py-3 rounded-xl border flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors ${
                theme === 'light'
                  ? 'border-[#0B6E4F] bg-[#E3F2EC] text-[#0B6E4F]'
                  : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9]'
              }`}
            >
              <Sun className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{strings.themeLight}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`min-h-[56px] px-4 py-3 rounded-xl border flex items-center gap-3 text-sm font-semibold cursor-pointer transition-colors ${
                theme === 'dark'
                  ? 'border-[#14966D] bg-[#0A3D2C] text-[#A7F3D0]'
                  : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9]'
              }`}
            >
              <Moon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{strings.themeDark}</span>
            </button>
          </div>
        </NoorCard>

        <NoorCard className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0A1628] dark:text-white">
            <Type className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399]" aria-hidden="true" />
            <span>{strings.textScaleTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                { id: 'standard', label: strings.textScaleStandard },
                { id: 'large', label: strings.textScaleLarge },
                { id: 'elderly', label: strings.textScaleElderly }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTextScale(opt.id)}
                className={`min-h-[56px] px-4 py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                  textScale === opt.id
                    ? 'border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#A7F3D0]'
                    : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] text-[#0A1628] dark:text-[#F1F5F9]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </NoorCard>
      </div>

      <UpdateCenterCard strings={strings} />

      <NoorInfoCallout title={strings.securityTitle} body={strings.securitySummary} />

      <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
        <ShieldCheck className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399] shrink-0" aria-hidden="true" />
        <span>Preferences are stored locally on your device with zero tracking or external telemetry.</span>
      </div>
    </div>
  );
}
