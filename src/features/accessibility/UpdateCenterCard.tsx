import React, { useState } from 'react';
import { CheckCircle2, Info, RefreshCw, ShieldCheck, Smartphone, AlertCircle } from 'lucide-react';
import type { UiStrings } from '../../core/i18n/translations';
import {
  ANDROID_UPDATE_METADATA,
  applyWebUpdateReload,
  checkForWebUpdate,
  getCurrentWebVersionInfo,
  type WebVersionManifest
} from '../../core/data/updateService';
import { NoorCard } from '../../core/ui/NoorComponents';

interface UpdateCenterCardProps {
  strings: UiStrings;
}

type WebUpdateUiState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'up_to_date'; manifest: WebVersionManifest }
  | { status: 'update_available'; manifest: WebVersionManifest }
  | { status: 'error'; message: string };

const STORAGE_LAST_CHECKED_KEY = 'noor_web_update_last_checked_v1';

export function UpdateCenterCard({ strings }: UpdateCenterCardProps) {
  const current = getCurrentWebVersionInfo();
  const [state, setState] = useState<WebUpdateUiState>({ status: 'idle' });
  const [lastCheckedIso, setLastCheckedIso] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_LAST_CHECKED_KEY);
    } catch {
      return null;
    }
  });

  async function handleCheckUpdates() {
    if (state.status === 'checking') return;
    setState({ status: 'checking' });

    const result = await checkForWebUpdate(current.version, current.buildId);
    const nowIso = new Date().toISOString();

    if (result.status === 'up_to_date') {
      try {
        localStorage.setItem(STORAGE_LAST_CHECKED_KEY, nowIso);
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
      setLastCheckedIso(nowIso);
      setState({ status: 'up_to_date', manifest: result.manifest });
    } else if (result.status === 'update_available') {
      try {
        localStorage.setItem(STORAGE_LAST_CHECKED_KEY, nowIso);
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
      setLastCheckedIso(nowIso);
      setState({ status: 'update_available', manifest: result.manifest });
    } else {
      setState({ status: 'error', message: result.message });
    }
  }

  const activeManifest =
    state.status === 'up_to_date' || state.status === 'update_available' ? state.manifest : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="update-center-section">
      {/* Web Update Center */}
      <NoorCard className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0A1628] dark:text-white">
              <RefreshCw
                className={`w-4 h-4 text-[#0B6E4F] dark:text-[#34D399] ${
                  state.status === 'checking' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>{strings.updateCenterTitle}</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{strings.updateCenterSubtitle}</p>
          </div>
          <span className="text-xs font-mono text-[#9E7812] dark:text-[#E0B94C] shrink-0">
            v{current.version}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm bg-[#F7F8F6] dark:bg-[#08111F] p-3.5 rounded-xl border border-[#DCE1DA] dark:border-[#1F324D]">
          <div>
            <span className="block text-xs text-[#475569] dark:text-[#94A3B8]">
              {strings.updateCurrentVersion}
            </span>
            <span className="font-semibold text-[#0A1628] dark:text-white" data-testid="update-current-version">
              v{current.version}
            </span>
            <span className="block text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">
              {current.buildId}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#475569] dark:text-[#94A3B8]">
              {strings.updateLatestVersion}
            </span>
            <span className="font-semibold text-[#0A1628] dark:text-white" data-testid="update-latest-version">
              {activeManifest ? `v${activeManifest.version}` : '—'}
            </span>
            {activeManifest && (
              <span className="block text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">
                {activeManifest.buildId}
              </span>
            )}
          </div>
        </div>

        {lastCheckedIso && (
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            {strings.updateLastChecked}: {new Date(lastCheckedIso).toLocaleString()}
          </p>
        )}

        {state.status === 'checking' && (
          <p className="text-sm text-[#0B6E4F] dark:text-[#34D399]" data-testid="update-status-message">
            {strings.updateChecking}
          </p>
        )}

        {state.status === 'up_to_date' && (
          <div
            className="flex items-center gap-2 text-sm text-[#0B6E4F] dark:text-[#34D399]"
            data-testid="update-status-message"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{strings.updateUpToDate}</span>
          </div>
        )}

        {state.status === 'update_available' && (
          <div
            className="p-3.5 rounded-xl border border-[#0B6E4F] bg-[#E3F2EC] dark:bg-[#0A3D2C] space-y-2"
            data-testid="update-status-message"
          >
            <p className="text-sm font-semibold text-[#0B6E4F] dark:text-[#A7F3D0]">
              {strings.updateAvailableLabel}: v{state.manifest.version}
            </p>
            <button
              type="button"
              onClick={applyWebUpdateReload}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0B6E4F] text-white text-sm font-semibold hover:bg-[#09593F] transition-colors cursor-pointer"
              data-testid="update-apply-reload-btn"
            >
              {strings.updateRefreshButton}
            </button>
          </div>
        )}

        {state.status === 'error' && (
          <div
            className="flex items-start gap-2 text-sm text-[#B91C1C] dark:text-[#F87171]"
            data-testid="update-status-message"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{state.message}</span>
          </div>
        )}

        {activeManifest && activeManifest.releaseNotes.length > 0 && (
          <div className="space-y-1.5 border-t border-[#DCE1DA] dark:border-[#1F324D] pt-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[#475569] dark:text-[#94A3B8]">
              {strings.updateReleaseNotes}
            </h4>
            <ul className="space-y-1 text-xs text-[#334155] dark:text-[#CBD5E1] list-disc ps-4">
              {activeManifest.releaseNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleCheckUpdates}
            disabled={state.status === 'checking'}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#0B6E4F] dark:border-[#34D399] text-[#0B6E4F] dark:text-[#A7F3D0] text-sm font-semibold hover:bg-[#E3F2EC] dark:hover:bg-[#0A3D2C] transition-colors disabled:opacity-60 cursor-pointer inline-flex items-center gap-2"
            data-testid="check-for-updates-btn"
          >
            <RefreshCw className={`w-4 h-4 ${state.status === 'checking' ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{strings.updateCheckButton}</span>
          </button>
        </div>

        <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{strings.updateWebNotice}</p>
      </NoorCard>

      {/* About / Version & Android Update Info */}
      <NoorCard className="space-y-4" data-testid="about-version-section">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0A1628] dark:text-white">
          <Info className="w-4 h-4 text-[#9E7812] dark:text-[#E0B94C]" aria-hidden="true" />
          <span>{strings.aboutTitle}</span>
        </div>

        <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">{strings.aboutSubtitle}</p>

        <dl className="space-y-2 text-sm border-t border-[#DCE1DA] dark:border-[#1F324D] pt-3">
          <div className="flex justify-between gap-3">
            <dt className="text-[#475569] dark:text-[#94A3B8]">Web Version</dt>
            <dd className="font-mono text-[#0A1628] dark:text-white">
              v{current.version} ({current.releaseDate})
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#475569] dark:text-[#94A3B8]">Android Package ID</dt>
            <dd className="font-mono text-[#0A1628] dark:text-white">{ANDROID_UPDATE_METADATA.packageId}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#475569] dark:text-[#94A3B8]">Android Version</dt>
            <dd className="font-mono text-[#0A1628] dark:text-white">
              {ANDROID_UPDATE_METADATA.versionName} (Build {ANDROID_UPDATE_METADATA.versionCode})
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#475569] dark:text-[#94A3B8]">Android Update Source</dt>
            <dd className="text-end text-[#0A1628] dark:text-white">{ANDROID_UPDATE_METADATA.updateChannel}</dd>
          </div>
        </dl>

        <div className="p-3 rounded-xl bg-[#F7F8F6] dark:bg-[#08111F] border border-[#DCE1DA] dark:border-[#1F324D] flex items-start gap-2.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
          <Smartphone className="w-4 h-4 text-[#0B6E4F] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{strings.updateAndroidNote}</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#0B6E4F] dark:text-[#34D399] font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{strings.aboutFreeForever}</span>
        </div>
      </NoorCard>
    </div>
  );
}
