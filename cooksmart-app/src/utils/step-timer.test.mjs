/**
 * Automated Unit Tests for CookSmart Sprint 1 Utilities (`step-timer.ts`).
 * Run with: `node --test cooksmart-app/src/utils/step-timer.test.mjs`
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { extractDurationSeconds, formatCountdown } from './step-timer.ts';

test('extractDurationSeconds parses range durations using upper bound', () => {
  assert.equal(
    extractDurationSeconds('Sear chicken 5-6 minutes per side until golden.'),
    360,
  );
  assert.equal(
    extractDurationSeconds('Simmer for 10 to 12 mins over low heat.'),
    720,
  );
});

test('extractDurationSeconds parses single minute, second, and hour durations', () => {
  assert.equal(extractDurationSeconds('Cook garlic for 4 minutes.'), 240);
  assert.equal(extractDurationSeconds('Toast spices for 30 seconds.'), 30);
  assert.equal(extractDurationSeconds('Slow braise for 1 hour.'), 3600);
});

test('extractDurationSeconds returns null when no duration is present', () => {
  assert.equal(extractDurationSeconds('Pat the chicken dry and season with salt.'), null);
  assert.equal(extractDurationSeconds(''), null);
});

test('formatCountdown formats seconds into MM:SS or H:MM:SS', () => {
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(360), '06:00');
  assert.equal(formatCountdown(3661), '1:01:01');
  assert.equal(formatCountdown(-5), '00:00');
});
