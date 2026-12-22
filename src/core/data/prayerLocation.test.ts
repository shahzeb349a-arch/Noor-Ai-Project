import test from 'node:test';
import assert from 'node:assert/strict';
import { computePrayerTimes } from './offlineAstronomy.ts';
import { WORLD_CITIES } from './offlineContent.ts';
import {
  getRecommendedMethodForCountry,
  getWorldCountries,
  haversineDistanceKm,
  resolveLocationFromCoordinatesOffline,
  resolvedLocationFromCity
} from './worldwideLocation.ts';

test('Worldwide gazetteer covers multiple countries and UAE cities cleanly', () => {
  const countries = getWorldCountries().map((c) => c.countryCode);
  for (const code of ['AE', 'SA', 'PK', 'GB', 'US', 'CA', 'EG', 'TR', 'MY', 'ID', 'JP', 'AU']) {
    assert.ok(countries.includes(code), `Missing country ${code}`);
  }
  const uaeCities = WORLD_CITIES.filter((c) => c.countryCode === 'AE').map((c) => c.id);
  assert.ok(uaeCities.includes('dubai'));
  assert.ok(uaeCities.includes('abu_dhabi'));
  assert.ok(uaeCities.includes('sharjah'));
});

test('Offline GPS coordinate resolution works for Dubai, Sharjah, Abu Dhabi, and London', () => {
  const dubai = resolveLocationFromCoordinatesOffline(25.2048, 55.2708);
  assert.equal(dubai.cityName, 'Dubai');
  assert.equal(dubai.countryCode, 'AE');
  assert.equal(dubai.timeZoneId, 'Asia/Dubai');
  assert.equal(dubai.isApproximateMatch, false);

  const abuDhabi = resolveLocationFromCoordinatesOffline(24.4539, 54.3773);
  assert.equal(abuDhabi.cityName, 'Abu Dhabi');
  assert.equal(abuDhabi.countryCode, 'AE');

  const london = resolveLocationFromCoordinatesOffline(51.5072, -0.1276);
  assert.equal(london.cityName, 'London');
  assert.equal(london.countryCode, 'GB');
  assert.equal(london.timeZoneId, 'Europe/London');

  const nearDubai = resolveLocationFromCoordinatesOffline(24.75, 55.1);
  assert.equal(nearDubai.countryCode, 'AE');
  assert.equal(nearDubai.timeZoneId, 'Asia/Dubai');
});

test('Dubai and Abu Dhabi compute UAE (IACAD) method and distinct longitude solar times', () => {
  const dubai = WORLD_CITIES.find((c) => c.id === 'dubai')!;
  const abuDhabi = WORLD_CITIES.find((c) => c.id === 'abu_dhabi')!;
  const sampleDate = new Date('2026-04-10T08:00:00Z');

  const dubaiSnap = computePrayerTimes(dubai, sampleDate);
  const abuDhabiSnap = computePrayerTimes(abuDhabi, sampleDate);

  assert.equal(dubaiSnap.calculationMethodId, 'UAE');
  assert.equal(abuDhabiSnap.calculationMethodId, 'UAE');
  assert.equal(dubaiSnap.timeZoneId, 'Asia/Dubai');
  assert.equal(dubaiSnap.utcOffsetHours, 4);
  assert.equal(dubaiSnap.isDstActive, false);
  assert.notEqual(dubaiSnap.dhuhr, abuDhabiSnap.dhuhr);
  assert.ok(dubaiSnap.fajr < dubaiSnap.sunrise && dubaiSnap.sunrise < dubaiSnap.dhuhr);
  assert.ok(dubaiSnap.dhuhr < dubaiSnap.asr && dubaiSnap.asr < dubaiSnap.maghrib && dubaiSnap.maghrib < dubaiSnap.isha);
});

test('London handles GMT/BST Daylight Saving Time and summer high-latitude twilight', () => {
  const london = WORLD_CITIES.find((c) => c.id === 'london')!;

  const winterSnap = computePrayerTimes(london, new Date('2026-01-15T12:00:00Z'));
  assert.equal(winterSnap.calculationMethodId, 'MWL');
  assert.equal(winterSnap.isDstActive, false);
  assert.equal(winterSnap.utcOffsetHours, 0);

  const summerSnap = computePrayerTimes(london, new Date('2026-06-21T12:00:00Z'));
  assert.equal(summerSnap.isDstActive, true);
  assert.equal(summerSnap.utcOffsetHours, 1);
  assert.ok(summerSnap.fajr < summerSnap.sunrise);
  assert.ok(summerSnap.sunrise < summerSnap.dhuhr);
  assert.ok(summerSnap.dhuhr < summerSnap.asr);
  assert.ok(summerSnap.asr < summerSnap.maghrib);
  assert.ok(summerSnap.maghrib < summerSnap.isha);
});

test('New York switches DST between EST (-5) and EDT (-4) with ISNA method', () => {
  const nyc = WORLD_CITIES.find((c) => c.id === 'new_york')!;

  const winter = computePrayerTimes(nyc, new Date('2026-01-15T15:00:00Z'));
  const summer = computePrayerTimes(nyc, new Date('2026-07-15T15:00:00Z'));

  assert.equal(winter.calculationMethodId, 'ISNA');
  assert.equal(winter.utcOffsetHours, -5);
  assert.equal(winter.isDstActive, false);

  assert.equal(summer.utcOffsetHours, -4);
  assert.equal(summer.isDstActive, true);
});

test('Midnight boundary rolls local calendar date accurately in target location timezone', () => {
  const dubai = resolvedLocationFromCity(WORLD_CITIES.find((c) => c.id === 'dubai')!);
  // 2026-06-15 21:30 UTC is already 2026-06-16 01:30 in Asia/Dubai (UTC+4)
  const snap = computePrayerTimes(dubai, new Date('2026-06-15T21:30:00Z'));
  assert.equal(snap.localDateIso, '2026-06-16');
  assert.equal(snap.localTimeFormatted, '01:30');
});

test('Manual method override and Hanafi Asr produce expected timing differences', () => {
  const karachi = WORLD_CITIES.find((c) => c.id === 'karachi')!;
  const date = new Date('2026-03-20T12:00:00Z');

  assert.equal(getRecommendedMethodForCountry('PK'), 'KARACHI');
  assert.equal(getRecommendedMethodForCountry('SA'), 'UMM_AL_QURA');

  const stdKarachi = computePrayerTimes(karachi, date, {
    methodId: 'AUTO',
    asrSchool: 'standard'
  });
  const hanafiKarachi = computePrayerTimes(karachi, date, {
    methodId: 'AUTO',
    asrSchool: 'hanafi'
  });
  const isnaOverride = computePrayerTimes(karachi, date, {
    methodId: 'ISNA',
    asrSchool: 'standard'
  });

  assert.equal(stdKarachi.calculationMethodId, 'KARACHI');
  assert.ok(hanafiKarachi.asr > stdKarachi.asr, 'Hanafi Asr must be later than Standard Asr');
  assert.equal(isnaOverride.calculationMethodId, 'ISNA');
  assert.ok(isnaOverride.fajr > stdKarachi.fajr, 'ISNA 15° Fajr must be later than Karachi 18° Fajr');
});

test('Haversine distance accurately detects inter-city travel distance', () => {
  const dubaiToAbuDhabiKm = haversineDistanceKm(25.2048, 55.2708, 24.4539, 54.3773);
  assert.ok(dubaiToAbuDhabiKm > 100 && dubaiToAbuDhabiKm < 150);
  const dubaiToLondonKm = haversineDistanceKm(25.2048, 55.2708, 51.5072, -0.1276);
  assert.ok(dubaiToLondonKm > 5000 && dubaiToLondonKm < 6000);
});
