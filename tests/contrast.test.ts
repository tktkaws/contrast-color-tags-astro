import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AA_NORMAL_TEXT, blackOrWhite, contrastRatio, formatRatio, pickTextColor } from '../src/lib/contrast.ts';

const steps = [0, 51, 85, 119, 153, 204, 255];
const hex = (value: number) => value.toString(16).padStart(2, '0');
const grid = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${hex(r)}${hex(g)}${hex(b)}`)));

test('既知のコントラスト比と一致する', () => {
  assert.equal(contrastRatio('#ffffff', '#000000'), 21);
  assert.equal(contrastRatio('#ffffff', '#ffe08a').toFixed(2), '1.29');
  assert.equal(contrastRatio('#000000', '#ffe08a').toFixed(2), '16.28');
  assert.ok(contrastRatio('#ffffff', '#777777') < AA_NORMAL_TEXT);
});

test('基準未満の比を 4.50 と表示しない', () => {
  assert.equal(formatRatio(4.4999), '4.49');
  assert.equal(formatRatio(4.5), '4.50');
  assert.equal(formatRatio(21), '21.00');
});

test('白か黒のどちらかは必ず AA を満たす', () => {
  for (let r = 0; r < 256; r += 3)
    for (let g = 0; g < 256; g += 3)
      for (let b = 0; b < 256; b += 5) {
        const background = `#${hex(r)}${hex(g)}${hex(b)}`;
        assert.ok(contrastRatio(blackOrWhite(background), background) >= AA_NORMAL_TEXT, background);
      }
});

test('設定色が AA を満たせば比が高い方を、満たさなければ白か黒を選ぶ', () => {
  const colors = grid.filter((_, i) => i % 5 === 0);
  for (const background of colors)
    for (const light of colors)
      for (const dark of colors) {
        const result = pickTextColor(light, dark, background);
        const ratio = contrastRatio(result, background);
        const best = Math.max(contrastRatio(light, background), contrastRatio(dark, background));
        const message = `${light}, ${dark} / ${background} → ${result}`;
        assert.ok(ratio >= AA_NORMAL_TEXT, message);
        if (best >= AA_NORMAL_TEXT) {
          assert.ok(result === light || result === dark, message);
          assert.equal(ratio, best, message);
        } else {
          assert.equal(result, blackOrWhite(background), message);
        }
      }
});
