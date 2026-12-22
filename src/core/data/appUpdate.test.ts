import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ALLOWED_GITHUB_UPDATE_HOSTS,
  checkForWebUpdate,
  compareSemVer,
  isAllowedHttpsUrl,
  parseWebVersionManifest
} from './updateService';

test('compareSemVer orders pre-release, stable, minor, and major versions cleanly', () => {
  assert.ok(compareSemVer('1.0.0', '1.0.0-foundation') > 0);
  assert.ok(compareSemVer('1.0.1', '1.0.0') > 0);
  assert.ok(compareSemVer('v1.2.0', '1.1.9') > 0);
  assert.equal(compareSemVer('v1.0.0', '1.0.0'), 0);
  assert.ok(compareSemVer('1.0.0', '2.0.0') < 0);
});

test('isAllowedHttpsUrl allows only HTTPS GitHub release hosts', () => {
  assert.equal(
    isAllowedHttpsUrl('https://api.github.com/repos/org/noor/releases/latest', ALLOWED_GITHUB_UPDATE_HOSTS),
    true
  );
  assert.equal(
    isAllowedHttpsUrl(
      'https://github.com/org/noor/releases/download/v1.0.1/noor-release.apk',
      ALLOWED_GITHUB_UPDATE_HOSTS
    ),
    true
  );
  assert.equal(
    isAllowedHttpsUrl(
      'http://github.com/org/noor/releases/download/v1.0.1/noor-release.apk',
      ALLOWED_GITHUB_UPDATE_HOSTS
    ),
    false
  );
  assert.equal(
    isAllowedHttpsUrl('https://github.com.evil.example/app.apk', ALLOWED_GITHUB_UPDATE_HOSTS),
    false
  );
});

test('public/version.json is a valid Web manifest with freeForever enabled', () => {
  const manifestPath = path.resolve(process.cwd(), 'public/version.json');
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const parsed = parseWebVersionManifest(raw);
  assert.ok(parsed, 'public/version.json must parse cleanly');
  assert.equal(parsed.platform, 'web');
  assert.equal(parsed.freeForever, true);
  assert.ok(parsed.releaseNotes.length > 0);
});

test('checkForWebUpdate handles up-to-date, newer version, newer buildId, timeout, offline, and invalid JSON', async () => {
  const sameResp = async () =>
    new Response(
      JSON.stringify({
        appName: 'NOOR AI',
        platform: 'web',
        version: '1.0.0',
        buildId: 'b1',
        releaseDate: '2026-12-21',
        releaseNotes: ['Stable'],
        freeForever: true
      }),
      { status: 200 }
    );
  const upToDate = await checkForWebUpdate('1.0.0', 'b1', sameResp as unknown as typeof fetch);
  assert.equal(upToDate.status, 'up_to_date');

  const newerBuild = await checkForWebUpdate('1.0.0', 'b0', sameResp as unknown as typeof fetch);
  assert.equal(newerBuild.status, 'update_available');

  const newerVerResp = async () =>
    new Response(
      JSON.stringify({
        appName: 'NOOR AI',
        platform: 'web',
        version: '1.1.0',
        buildId: 'b2',
        releaseDate: '2026-12-22',
        releaseNotes: ['New update'],
        freeForever: true
      }),
      { status: 200 }
    );
  const updateAvail = await checkForWebUpdate('1.0.0', 'b1', newerVerResp as unknown as typeof fetch);
  assert.equal(updateAvail.status, 'update_available');

  const badJsonResp = async () => new Response('{invalid', { status: 200 });
  const badJson = await checkForWebUpdate('1.0.0', 'b1', badJsonResp as unknown as typeof fetch);
  assert.equal(badJson.status, 'error');
  assert.equal(badJson.kind, 'invalid_response');

  const offlineResp = async () => {
    throw new TypeError('Failed to fetch');
  };
  const offline = await checkForWebUpdate('1.0.0', 'b1', offlineResp as unknown as typeof fetch);
  assert.equal(offline.status, 'error');
  assert.equal(offline.kind, 'network');

  const slowResp = async (_url: string | URL | Request, init?: RequestInit) =>
    new Promise<Response>((_, reject) => {
      init?.signal?.addEventListener('abort', () => {
        const err = new Error('Aborted');
        err.name = 'AbortError';
        reject(err);
      });
    });
  const timedOut = await checkForWebUpdate('1.0.0', 'b1', slowResp as unknown as typeof fetch, 20);
  assert.equal(timedOut.status, 'error');
  assert.equal(timedOut.kind, 'timeout');
});

test('Android updater enforces official installer, FileProvider, signing verification, and zero hardcoded secrets', () => {
  const manifest = fs.readFileSync(path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  assert.ok(manifest.includes('android.permission.REQUEST_INSTALL_PACKAGES'));
  assert.ok(manifest.includes('androidx.core.content.FileProvider'));
  assert.ok(manifest.includes('@xml/file_paths'));

  const filePaths = fs.readFileSync(path.resolve(process.cwd(), 'android/app/src/main/res/xml/file_paths.xml'), 'utf8');
  assert.ok(filePaths.includes('path="updates/"'));

  const gradle = fs.readFileSync(path.resolve(process.cwd(), 'android/app/build.gradle.kts'), 'utf8');
  assert.ok(gradle.includes('applicationId = "com.noorai.app"'));
  assert.ok(gradle.includes('System.getenv("NOOR_KEYSTORE_PATH")'));
  assert.ok(gradle.includes('System.getenv("NOOR_KEYSTORE_PASSWORD")'));
  assert.ok(gradle.includes('UPDATE_GITHUB_OWNER'));
  assert.ok(gradle.includes('UPDATE_GITHUB_REPO'));

  const repoKt = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/java/com/noorai/app/core/data/AppUpdateRepository.kt'),
    'utf8'
  );
  assert.ok(repoKt.includes('application/vnd.android.package-archive'));
  assert.ok(repoKt.includes('GET_SIGNING_CERTIFICATES'));
  assert.ok(repoKt.includes('PACKAGE_MISMATCH'));
  assert.ok(repoKt.includes('SIGNATURE_MISMATCH'));
  assert.ok(repoKt.includes('DOWNGRADE_BLOCKED'));
  assert.ok(!/pm\s+install\b|Runtime\.getRuntime\(\)\.exec/.test(repoKt), 'Must never attempt silent install');
});
