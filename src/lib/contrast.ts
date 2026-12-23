export const AA_NORMAL_TEXT = 4.5;

function hexToRgb(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
}

/** 相対輝度。黒は 0、白は 1 */
export function relativeLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** コントラスト比。1〜21 */
export function contrastRatio(colorA: string, colorB: string) {
  const a = relativeLuminance(colorA);
  const b = relativeLuminance(colorB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** 白と黒のうち、背景色との比が高い方 */
export function blackOrWhite(background: string) {
  return contrastRatio('#ffffff', background) > contrastRatio('#000000', background)
    ? '#ffffff'
    : '#000000';
}

function hexToHsl(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const range = max - min;
  const lightness = (max + min) / 2;
  if (range === 0) return { hue: 0, saturation: 0, lightness };

  const saturation = range / (1 - Math.abs(2 * lightness - 1));
  const sector =
    max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { hue: sector * 60, saturation, lightness };
}

function hslToHex(hue: number, saturation: number, lightness: number) {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    const value = lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

/** 希望色が基準に届かなければ、色相と彩度を保ったまま明度だけを動かす */
export function ensureContrast(desired: string, background: string, target = AA_NORMAL_TEXT) {
  if (contrastRatio(desired, background) >= target) return desired;

  const { hue, saturation, lightness } = hexToHsl(desired);

  // end は 0（黒）か 1（白）。基準を満たす範囲で、希望色に最も近い明度を探す
  const search = (end: 0 | 1) => {
    const endColor = hslToHex(hue, saturation, end);
    if (contrastRatio(endColor, background) < target) return null;

    const backgroundLuminance = relativeLuminance(background);
    let failing = lightness;
    let passing: number = end;
    let color = endColor;
    for (let i = 0; i < 16; i++) {
      const middle = (failing + passing) / 2;
      const candidate = hslToHex(hue, saturation, middle);
      const luminance = relativeLuminance(candidate);
      const isBeyond = end === 1 ? luminance > backgroundLuminance : luminance < backgroundLuminance;
      if (isBeyond && contrastRatio(candidate, background) >= target) {
        passing = middle;
        color = candidate;
      } else {
        failing = middle;
      }
    }
    return { color, distance: Math.abs(passing - lightness) };
  };

  const [nearest] = [search(0), search(1)]
    .filter((result) => result !== null)
    .sort((a, b) => a.distance - b.distance);

  // target が 4.5 なら黒か白が必ず基準を満たすので、候補がなくなることはない
  return nearest?.color ?? blackOrWhite(background);
}
