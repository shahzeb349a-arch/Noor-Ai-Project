import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQiblaBearing,
  computePrayerTimes,
  getApproximateHijriDate
} from './offlineAstronomy.ts';
import { MODULE_ROADMAP, SURAH_AL_FATIHAH, WORLD_CITIES } from './offlineContent.ts';
import { UI_STRINGS, isRtlLanguage } from '../i18n/translations.ts';

test('Qibla bearing from London points southeast (~119 deg)', () => {
  const bearing = calculateQiblaBearing(51.5072, -0.1276);
  assert.ok(bearing >= 117 && bearing <= 121, `Expected ~119 deg, got ${bearing}`);
});

test('Qibla bearing from Karachi points west (~267 deg)', () => {
  const bearing = calculateQiblaBearing(24.8607, 67.0011);
  assert.ok(bearing >= 264 && bearing <= 270, `Expected ~267 deg, got ${bearing}`);
});

test('Offline prayer times are chronologically ordered', () => {
  const karachi = WORLD_CITIES.find((c) => c.id === 'karachi');
  assert.ok(karachi, 'Karachi coordinate should exist');

  const snapshot = computePrayerTimes(karachi, new Date('2026-06-15T12:00:00Z'));
  assert.ok(snapshot.fajr < snapshot.sunrise);
  assert.ok(snapshot.sunrise < snapshot.dhuhr);
  assert.ok(snapshot.dhuhr < snapshot.asr);
  assert.ok(snapshot.asr < snapshot.maghrib);
  assert.ok(snapshot.maghrib < snapshot.isha);
});

test('Offline Hijri date returns valid year and month bounds', () => {
  const hijri = getApproximateHijriDate(new Date('2026-12-08T12:00:00Z'));
  assert.ok(hijri.year >= 1447 && hijri.year <= 1449);
  assert.ok(hijri.day >= 1 && hijri.day <= 30);
  assert.ok(hijri.monthIndex >= 0 && hijri.monthIndex <= 11);
});

test('Surah Al-Fatihah contains 7 verified verses with English and Urdu translations', () => {
  assert.equal(SURAH_AL_FATIHAH.length, 7);
  for (const verse of SURAH_AL_FATIHAH) {
    assert.equal(verse.sourceType, 'QURAN_PRIMARY');
    assert.ok(verse.arabicUthmani.trim().length > 0);
    assert.ok(verse.translationEn.trim().length > 0);
    assert.ok(verse.translationUr.trim().length > 0);
  }
});

test('Phase 1 foundation and Phase 2 Quran modules report FOUNDATION_READY', () => {
  const ready = MODULE_ROADMAP.filter((m) => m.availability === 'FOUNDATION_READY').map((m) => m.id);
  assert.deepEqual(ready, ['foundation_dashboard', 'quran_reader']);
});

test('Urdu and Arabic enforce RTL while English uses LTR', () => {
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('ar'), true);
  assert.equal(isRtlLanguage('en'), false);
  assert.ok(UI_STRINGS.ur.greetingSalam.length > 0);
  assert.ok(UI_STRINGS.ar.greetingSalam.length > 0);
});
