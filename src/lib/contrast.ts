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

/** 表示用。4.497 が「4.50」と見えて判定と食い違わないよう、四捨五入せず切り捨てる */
export function formatRatio(ratio: number) {
  return (Math.floor(ratio * 100) / 100).toFixed(2);
}

/** 白と黒のうち、背景色との比が高い方 */
export function blackOrWhite(background: string) {
  return contrastRatio('#ffffff', background) > contrastRatio('#000000', background)
    ? '#ffffff'
    : '#000000';
}

/** 明暗 2 色のうち比が高い方。基準に届かなければ白か黒 */
export function pickTextColor(light: string, dark: string, background: string) {
  const preferred =
    contrastRatio(light, background) >= contrastRatio(dark, background) ? light : dark;
  return contrastRatio(preferred, background) >= AA_NORMAL_TEXT
    ? preferred
    : blackOrWhite(background);
}
