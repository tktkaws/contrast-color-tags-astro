import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AA_NORMAL_TEXT, blackOrWhite, contrastRatio, ensureContrast } from '../src/lib/contrast.ts';

const steps = [0, 51, 85, 119, 153, 204, 255];
const hex = (value: number) => value.toString(16).padStart(2, '0');
const grid = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${hex(r)}${hex(g)}${hex(b)}`)));

test('既知のコントラスト比と一致する', () => {
  assert.equal(contrastRatio('#ffffff', '#000000'), 21);
  assert.equal(contrastRatio('#ffffff', '#ffe08a').toFixed(2), '1.29');
  assert.equal(contrastRatio('#000000', '#ffe08a').toFixed(2), '16.28');
  assert.ok(contrastRatio('#ffffff', '#777777') < AA_NORMAL_TEXT);
});

test('白か黒のどちらかは必ず AA を満たす', () => {
  for (let r = 0; r < 256; r += 3)
    for (let g = 0; g < 256; g += 3)
      for (let b = 0; b < 256; b += 5) {
        const background = `#${hex(r)}${hex(g)}${hex(b)}`;
        assert.ok(contrastRatio(blackOrWhite(background), background) >= AA_NORMAL_TEXT, background);
      }
});

test('どの希望色と背景色でも AA を満たし、満たす希望色は変えない', () => {
  for (const background of grid)
    for (const desired of grid) {
      const result = ensureContrast(desired, background);
      assert.match(result, /^#[0-9a-f]{6}$/);
      assert.ok(contrastRatio(result, background) >= AA_NORMAL_TEXT, `${desired} / ${background} → ${result}`);
      if (contrastRatio(desired, background) >= AA_NORMAL_TEXT) assert.equal(result, desired);
    }
});

test('無彩色の調整結果は、基準を満たす灰色のうち希望色に最も近い', () => {
  const grays = Array.from({ length: 256 }, (_, v) => v);
  const gray = (v: number) => `#${hex(v).repeat(3)}`;
  for (const background of grid.filter((_, i) => i % 7 === 0)) {
    const passing = grays.filter((v) => contrastRatio(gray(v), background) >= AA_NORMAL_TEXT);
    for (const v of grays) {
      const result = parseInt(ensureContrast(gray(v), background).slice(1, 3), 16);
      const best = Math.min(...passing.map((p) => Math.abs(p - v)));
      assert.equal(Math.abs(result - v), best, `${gray(v)} / ${background}`);
    }
  }
});
