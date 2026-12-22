export interface WebVersionManifest {
  appName: string;
  platform: 'web';
  version: string;
  buildId: string;
  releaseDate: string;
  releaseNotes: string[];
  freeForever: boolean;
}

export interface ParsedSemVer {
  major: number;
  minor: number;
  patch: number;
  preRelease: string | null;
}

export type WebUpdateCheckResult =
  | { status: 'up_to_date'; manifest: WebVersionManifest }
  | { status: 'update_available'; manifest: WebVersionManifest }
  | { status: 'error'; kind: 'network' | 'timeout' | 'invalid_response'; message: string };

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

export const ALLOWED_GITHUB_UPDATE_HOSTS = [
  'api.github.com',
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com'
] as const;

export const ANDROID_UPDATE_METADATA = {
  packageId: 'com.noorai.app',
  versionName: '1.0.0-foundation',
  versionCode: 1,
  updateChannel: 'GitHub Releases (HTTPS)',
  installMethod: 'Official Android Package Installer (user-approved)'
} as const;

export function getCurrentWebVersionInfo(): {
  version: string;
  buildId: string;
  releaseDate: string;
} {
  const version = typeof __NOOR_WEB_VERSION__ !== 'undefined' ? __NOOR_WEB_VERSION__ : '1.0.0';
  const buildId = typeof __NOOR_WEB_BUILD_ID__ !== 'undefined' ? __NOOR_WEB_BUILD_ID__ : '2026.12.21-1';
  const releaseDate = typeof __NOOR_WEB_RELEASE_DATE__ !== 'undefined' ? __NOOR_WEB_RELEASE_DATE__ : '2026-12-21';
  return { version, buildId, releaseDate };
}

export function parseSemVer(raw: string): ParsedSemVer | null {
  const match = raw.trim().match(SEMVER_RE);
  if (!match) return null;
  const major = Number.parseInt(match[1], 10);
  const minor = Number.parseInt(match[2], 10);
  const patch = Number.parseInt(match[3], 10);
  if (!Number.isFinite(major) || !Number.isFinite(minor) || !Number.isFinite(patch)) return null;
  return {
    major,
    minor,
    patch,
    preRelease: match[4] ? match[4] : null
  };
}

export function compareSemVer(candidate: string, current: string): number {
  const a = parseSemVer(candidate);
  const b = parseSemVer(current);
  if (!a || !b) {
    return candidate.trim().replace(/^v/i, '').localeCompare(current.trim().replace(/^v/i, ''));
  }
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (a.preRelease === b.preRelease) return 0;
  if (a.preRelease === null) return 1;
  if (b.preRelease === null) return -1;
  return a.preRelease.localeCompare(b.preRelease);
}

export function isAllowedHttpsUrl(rawUrl: string, allowedHosts: readonly string[]): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' && allowedHosts.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function parseWebVersionManifest(raw: unknown): WebVersionManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.platform !== 'web') return null;
  if (typeof obj.version !== 'string' || !parseSemVer(obj.version)) return null;
  if (typeof obj.buildId !== 'string' || !obj.buildId.trim()) return null;

  const notes = Array.isArray(obj.releaseNotes)
    ? obj.releaseNotes.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  return {
    appName: typeof obj.appName === 'string' && obj.appName.trim() ? obj.appName.trim() : 'NOOR AI',
    platform: 'web',
    version: obj.version.trim(),
    buildId: obj.buildId.trim(),
    releaseDate: typeof obj.releaseDate === 'string' ? obj.releaseDate.trim() : '',
    releaseNotes: notes,
    freeForever: obj.freeForever !== false
  };
}

export async function checkForWebUpdate(
  currentVersion: string,
  currentBuildId: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 10_000
): Promise<WebUpdateCheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const manifestUrl = `/version.json?ts=${Date.now()}`;

  try {
    const response = await fetchImpl(manifestUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });

    if (!response.ok) {
      return {
        status: 'error',
        kind: 'network',
        message: `Update check failed (HTTP ${response.status}). Please try again.`
      };
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return {
        status: 'error',
        kind: 'invalid_response',
        message: 'Received an invalid version manifest from the server.'
      };
    }

    const manifest = parseWebVersionManifest(data);
    if (!manifest) {
      return {
        status: 'error',
        kind: 'invalid_response',
        message: 'The deployed version manifest is missing required fields.'
      };
    }

    const versionCmp = compareSemVer(manifest.version, currentVersion);
    const hasNewerBuild = versionCmp === 0 && manifest.buildId !== currentBuildId;
    if (versionCmp > 0 || hasNewerBuild) {
      return { status: 'update_available', manifest };
    }
    return { status: 'up_to_date', manifest };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 'error',
        kind: 'timeout',
        message: 'Connection timed out on a slow network. Please try again.'
      };
    }
    return {
      status: 'error',
      kind: 'network',
      message: 'Unable to check for updates while offline or unreachable.'
    };
  } finally {
    clearTimeout(timer);
  }
}

export function applyWebUpdateReload(): void {
  const url = new URL(window.location.href);
  url.searchParams.set('v', String(Date.now()));
  window.location.replace(url.toString());
}
