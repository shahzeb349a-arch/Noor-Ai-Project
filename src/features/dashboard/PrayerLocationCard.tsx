import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Globe,
  LocateFixed,
  MapPin,
  MapPinOff,
  RefreshCw
} from 'lucide-react';
import type {
  AsrJuristicSchool,
  LanguageCode,
  PrayerCalculationMethodId
} from '../../core/model/types';
import type { UiStrings } from '../../core/i18n/translations';
import { computePrayerTimes } from '../../core/data/offlineAstronomy';
import {
  getCitiesByCountry,
  getMethodLabelForLanguage,
  getRecommendedMethodForCountry,
  getWorldCountries,
  PRAYER_CALCULATION_METHODS,
  PRAYER_METHOD_ORDER
} from '../../core/data/worldwideLocation';
import { usePrayerLocation } from '../../core/data/usePrayerLocation';
import {
  NoorCard,
  NoorErrorState,
  NoorSectionHeader
} from '../../core/ui/NoorComponents';

interface PrayerLocationCardProps {
  language: LanguageCode;
  strings: UiStrings;
}

export function PrayerLocationCard({ language, strings }: PrayerLocationCardProps) {
  const {
    mode,
    permissionStatus,
    isDetecting,
    statusMessage,
    activeLocation,
    manualCityId,
    methodSelection,
    asrSchool,
    requestGpsDetection,
    selectManualCity,
    selectManualCountry,
    selectMethod,
    selectAsrSchool
  } = usePrayerLocation();

  // Keep a periodic tick so midnight rollover & local time remain live
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const countries = useMemo(() => getWorldCountries(), []);
  const selectedManualCity = useMemo(() => {
    for (const c of countries) {
      const match = getCitiesByCountry(c.countryCode).find((city) => city.id === manualCityId);
      if (match) return match;
    }
    return getCitiesByCountry('SA')[0] ?? getCitiesByCountry(countries[0]?.countryCode || 'AE')[0];
  }, [countries, manualCityId]);

  const activeCountryCodeForManual =
    mode === 'manual' ? selectedManualCity?.countryCode || 'AE' : activeLocation.countryCode;

  const citiesForSelectedCountry = useMemo(() => {
    const list = getCitiesByCountry(selectedManualCity?.countryCode || 'AE');
    return list.length > 0 ? list : getCitiesByCountry('AE');
  }, [selectedManualCity]);

  const prayerResult = useMemo(() => {
    try {
      return {
        ok: true as const,
        data: computePrayerTimes(activeLocation, nowTick, {
          methodId: methodSelection,
          asrSchool,
          language
        })
      };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Unable to compute offline prayer times.'
      };
    }
  }, [activeLocation, asrSchool, language, methodSelection, nowTick]);

  const recommendedMethodSpec = useMemo(() => {
    const recId = getRecommendedMethodForCountry(activeLocation.countryCode || 'INTL');
    return PRAYER_CALCULATION_METHODS[recId];
  }, [activeLocation.countryCode]);

  const displayCity =
    language === 'ur'
      ? activeLocation.cityNameUr || activeLocation.cityName
      : language === 'ar'
        ? activeLocation.cityNameAr || activeLocation.cityName
        : activeLocation.cityName;

  const displayCountry =
    language === 'ur'
      ? activeLocation.countryNameUr || activeLocation.countryName
      : language === 'ar'
        ? activeLocation.countryNameAr || activeLocation.countryName
        : activeLocation.countryName;

  const displayLocationLine =
    activeLocation.regionName &&
    activeLocation.regionName !== activeLocation.cityName &&
    activeLocation.regionName !== displayCity
      ? `${displayCity}, ${activeLocation.regionName}, ${displayCountry}`
      : `${displayCity}, ${displayCountry}`;

  const isPreviewBlocked = permissionStatus === 'preview_blocked';
  const isUnsupported = permissionStatus === 'unavailable';
  const isUserDenied = permissionStatus === 'denied';
  const isGpsActive =
    mode === 'gps' &&
    !isPreviewBlocked &&
    !isUnsupported &&
    !isUserDenied;

  const statusTone = isGpsActive
    ? {
        badgeClass:
          'border-[#0B6E4F]/30 bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#6EE7B7]',
        label: strings.locationStatusGps,
        Icon: LocateFixed
      }
    : isPreviewBlocked
      ? {
          badgeClass:
            'border-[#B45309]/30 bg-[#FEF3C7] dark:bg-[#451A03]/60 text-[#92400E] dark:text-[#FCD34D]',
          label: strings.locationStatusPreviewBlocked,
          Icon: MapPinOff
        }
      : isUnsupported
        ? {
            badgeClass:
              'border-[#B45309]/30 bg-[#FEF3C7] dark:bg-[#451A03]/60 text-[#92400E] dark:text-[#FCD34D]',
            label: strings.locationStatusUnsupported,
            Icon: MapPinOff
          }
        : isUserDenied
          ? {
              badgeClass:
                'border-[#B45309]/30 bg-[#FEF3C7] dark:bg-[#451A03]/60 text-[#92400E] dark:text-[#FCD34D]',
              label: strings.locationStatusDenied,
              Icon: MapPinOff
            }
          : {
              badgeClass:
                'border-[#C59B27]/40 bg-[#FDF8E8] dark:bg-[#2A2008]/60 text-[#8A680F] dark:text-[#E0B94C]',
              label: strings.locationStatusManual,
              Icon: MapPin
            };

  const StatusIcon = statusTone.Icon;

  return (
    <NoorCard className="space-y-4">
      <NoorSectionHeader
        title={strings.prayerSectionTitle}
        subtitle={strings.prayerSectionSubtitle}
      />

      {/* Active Location Header & GPS Action */}
      <div className="rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] p-3.5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <span
              data-testid="location-status-badge"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusTone.badgeClass}`}
            >
              <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{statusTone.label}</span>
            </span>

            <p
              data-testid="resolved-location-label"
              className="text-sm sm:text-base font-semibold text-[#0A1628] dark:text-white pt-0.5"
            >
              {displayLocationLine}
            </p>

            {prayerResult.ok && (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span data-testid="resolved-timezone-id">{prayerResult.data.timeZoneId}</span>
                <span aria-hidden="true">·</span>
                <span data-testid="resolved-local-clock">
                  {strings.localTimeLabel}: {prayerResult.data.localDateIso}{' '}
                  {prayerResult.data.localTimeFormatted}
                </span>
                {isGpsActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span data-testid="resolved-gps-coords">
                      {activeLocation.latitude.toFixed(4)}°, {activeLocation.longitude.toFixed(4)}°
                    </span>
                  </>
                )}
                {prayerResult.data.isDstActive && (
                  <span
                    data-testid="dst-active-indicator"
                    className="inline-block px-1.5 py-0.5 rounded bg-[#E3F2EC] dark:bg-[#0A3D2C] text-[#0B6E4F] dark:text-[#6EE7B7] font-semibold text-[10px]"
                  >
                    {strings.dstActiveLabel}
                  </span>
                )}
              </p>
            )}
          </div>

          <button
            type="button"
            data-testid="gps-detect-button"
            onClick={requestGpsDetection}
            disabled={isDetecting}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0B6E4F] text-white hover:bg-[#08583F] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
          >
            {isDetecting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {isDetecting
                ? strings.detectingLocation
                : isGpsActive
                  ? strings.refreshGpsButton
                  : strings.useGpsButton}
            </span>
          </button>
        </div>

        {/* Accurate environment / permission notice */}
        {isPreviewBlocked ? (
          <p
            data-testid="location-preview-blocked-notice"
            className="text-xs text-[#92400E] dark:text-[#FCD34D] leading-relaxed"
          >
            {strings.locationPreviewBlockedHint}
          </p>
        ) : isUnsupported ? (
          <p
            data-testid="location-unsupported-notice"
            className="text-xs text-[#92400E] dark:text-[#FCD34D] leading-relaxed"
          >
            {strings.locationUnsupportedHint}
          </p>
        ) : isUserDenied ? (
          <p
            data-testid="location-permission-notice"
            className="text-xs text-[#92400E] dark:text-[#FCD34D] leading-relaxed"
          >
            {strings.locationPermissionDeniedHint}
          </p>
        ) : statusMessage ? (
          <p
            data-testid="location-status-message"
            className="text-xs text-[#92400E] dark:text-[#FCD34D] leading-relaxed"
          >
            {statusMessage}
          </p>
        ) : !isGpsActive && permissionStatus === 'prompt' ? (
          <p
            data-testid="location-permission-prompt"
            className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed"
          >
            {strings.locationPermissionPrompt}
          </p>
        ) : activeLocation.isApproximateMatch ? (
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            {strings.locationOfflineApproximateHint}
          </p>
        ) : null}
      </div>

      {/* Manual Worldwide Country & City Fallback / Override Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="noor-country-select"
            className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5"
          >
            {strings.countryLabel}
          </label>
          <select
            id="noor-country-select"
            data-testid="country-select"
            value={
              mode === 'manual'
                ? selectedManualCity?.countryCode || 'AE'
                : countries.some((c) => c.countryCode === activeCountryCodeForManual)
                  ? activeCountryCodeForManual
                  : selectedManualCity?.countryCode || 'AE'
            }
            onChange={(e) => selectManualCountry(e.target.value)}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-sm font-medium text-[#0A1628] dark:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#C59B27]"
          >
            {countries.map((country) => (
              <option key={country.countryCode} value={country.countryCode}>
                {language === 'ur'
                  ? country.nameUr
                  : language === 'ar'
                    ? country.nameAr
                    : country.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="noor-city-select"
            className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5"
          >
            {strings.cityLabel}
          </label>
          <select
            id="noor-city-select"
            data-testid="city-select"
            value={manualCityId}
            onChange={(e) => selectManualCity(e.target.value)}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-sm font-medium text-[#0A1628] dark:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#C59B27]"
          >
            {citiesForSelectedCountry.map((city) => (
              <option key={city.id} value={city.id}>
                {language === 'ur'
                  ? city.nameUr
                  : language === 'ar'
                    ? city.nameAr
                    : city.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Calculation Method & Asr School */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="noor-method-select"
            className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5"
          >
            {strings.calculationMethodLabel}
          </label>
          <select
            id="noor-method-select"
            data-testid="method-select"
            value={methodSelection}
            onChange={(e) => selectMethod(e.target.value as PrayerCalculationMethodId)}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs sm:text-sm font-medium text-[#0A1628] dark:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#C59B27]"
          >
            <option value="AUTO">
              {strings.calculationMethodAuto} — {getMethodLabelForLanguage(recommendedMethodSpec, language)}
            </option>
            {PRAYER_METHOD_ORDER.map((id) => {
              const spec = PRAYER_CALCULATION_METHODS[id];
              return (
                <option key={id} value={id}>
                  {getMethodLabelForLanguage(spec, language)}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label
            htmlFor="noor-asr-select"
            className="block text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5"
          >
            {strings.asrSchoolLabel}
          </label>
          <select
            id="noor-asr-select"
            data-testid="asr-school-select"
            value={asrSchool}
            onChange={(e) => selectAsrSchool(e.target.value as AsrJuristicSchool)}
            className="w-full min-h-[46px] rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3 text-xs sm:text-sm font-medium text-[#0A1628] dark:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#C59B27]"
          >
            <option value="standard">{strings.asrStandard}</option>
            <option value="hanafi">{strings.asrHanafi}</option>
          </select>
        </div>
      </div>

      {/* Prayer Times Grid & Active Method Display */}
      {!prayerResult.ok ? (
        <NoorErrorState message={prayerResult.error} />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { key: 'fajr', label: strings.prayerNames.fajr, time: prayerResult.data.fajr },
                { key: 'sunrise', label: strings.prayerNames.sunrise, time: prayerResult.data.sunrise },
                { key: 'dhuhr', label: strings.prayerNames.dhuhr, time: prayerResult.data.dhuhr },
                { key: 'asr', label: strings.prayerNames.asr, time: prayerResult.data.asr },
                { key: 'maghrib', label: strings.prayerNames.maghrib, time: prayerResult.data.maghrib },
                { key: 'isha', label: strings.prayerNames.isha, time: prayerResult.data.isha }
              ] as const
            ).map((item) => {
              const isNext = prayerResult.data.nextPrayerKey === item.key;
              return (
                <div
                  key={item.key}
                  data-testid={`prayer-time-${item.key}`}
                  className={`rounded-xl border px-3 py-2.5 text-center transition-colors ${
                    isNext
                      ? 'border-[#0B6E4F] bg-[#E3F2EC]/60 dark:bg-[#0A3D2C]/50'
                      : 'border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F]'
                  }`}
                >
                  <span className="block text-xs text-[#475569] dark:text-[#94A3B8]">
                    {item.label}
                  </span>
                  <span className="block mt-0.5 text-sm font-semibold font-mono-tabular text-[#0A1628] dark:text-white">
                    {item.time}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            data-testid="active-calculation-method-banner"
            className="flex items-center gap-2 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] px-3.5 py-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]"
          >
            <Globe className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399] shrink-0" aria-hidden="true" />
            <span className="font-medium">
              {prayerResult.data.calculationMethodLabel}
              {prayerResult.data.calculationMethodSource === 'auto' ? ' · Auto' : ''}
            </span>
          </div>

          {/* Qibla Bearing & Compass Dial */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D] bg-[#F7F8F6] dark:bg-[#08111F] p-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#9E7812] dark:text-[#E0B94C]">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>{strings.qiblaHeading}</span>
              </div>
              <p
                data-testid="qibla-bearing-value"
                className="text-2xl font-display font-semibold tabular-nums text-[#0A1628] dark:text-white"
              >
                {prayerResult.data.qiblaBearingDegrees}°
              </p>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                {strings.fromNorth}
              </p>
            </div>

            <svg
              viewBox="0 0 100 100"
              className="w-20 h-20 shrink-0"
              role="img"
              aria-label={`Qibla compass needle pointing to ${prayerResult.data.qiblaBearingDegrees} degrees`}
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                className="fill-white dark:fill-[#0F1D32] stroke-[#DCE1DA] dark:stroke-[#1F324D]"
                strokeWidth="2"
              />
              <text
                x="50"
                y="17"
                textAnchor="middle"
                className="fill-[#64748B] dark:fill-[#94A3B8] text-[9px] font-semibold"
              >
                N
              </text>
              <g transform={`rotate(${prayerResult.data.qiblaBearingDegrees} 50 50)`}>
                <polygon points="50,18 56,50 50,44 44,50" className="fill-[#0B6E4F] dark:fill-[#14966D]" />
                <polygon points="50,82 55,50 50,56 45,50" className="fill-[#C59B27]" />
              </g>
              <circle cx="50" cy="50" r="4" className="fill-[#0A1628] dark:fill-white" />
            </svg>
          </div>

          <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            {strings.prayerDisclaimer}
          </p>
        </div>
      )}
    </NoorCard>
  );
}
