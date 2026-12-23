import { AA_NORMAL_TEXT, contrastRatio, formatRatio } from '../lib/contrast';

export function byId<T extends HTMLElement>(id: string) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`#${id} が見つかりません`);
  return element as T;
}

/** カラーピッカーと HEX 入力を同期する。不正な HEX の間は最後の有効な色を保つ */
export function bindColorField(id: string, onChange: () => void) {
  const picker = byId<HTMLInputElement>(`${id}-picker`);
  const text = byId<HTMLInputElement>(id);
  const error = byId(`${id}-error`);

  const setValid = (valid: boolean) => {
    text.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
  };

  picker.addEventListener('input', () => {
    text.value = picker.value.toUpperCase();
    setValid(true);
    onChange();
  });

  const readText = () => {
    const digits = text.value.trim().replace(/^#/, '');
    const valid = /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(digits);
    setValid(valid);
    if (!valid) return;
    const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
    picker.value = `#${full.toLowerCase()}`;
    onChange();
  };
  text.addEventListener('input', readText);
  text.addEventListener('blur', () => {
    text.value = picker.value.toUpperCase();
    setValid(true);
  });

  // 再読み込み時にブラウザーが復元した入力値に合わせる
  text.value = picker.value.toUpperCase();
  return () => picker.value;
}

export function bindTagName() {
  const input = byId<HTMLInputElement>('tag-name');
  const update = () => {
    for (const tag of document.querySelectorAll('.contrast-tag')) tag.textContent = input.value || 'タグ名';
  };
  input.addEventListener('input', update);
  update();
}

/** 候補の文字色 1 つ分のタグ・比・判定を表示し、採用されていれば印を付ける */
export function showRatio(key: string, color: string, background: string, adopted: boolean) {
  const card = document.querySelector<HTMLElement>(`[data-candidate="${key}"]`)!;
  const ratio = contrastRatio(color, background);
  card.toggleAttribute('data-adopted', adopted);
  const tag = card.querySelector<HTMLElement>('.contrast-tag')!;
  tag.style.setProperty('--tag-bg', background);
  tag.style.setProperty('--tag-fg', color);
  card.querySelector<HTMLElement>('[data-swatch]')!.style.backgroundColor = color;
  card.querySelector('[data-ratio]')!.textContent = formatRatio(ratio);
  card.querySelector('[data-verdict]')!.textContent = ratio >= AA_NORMAL_TEXT ? '適合' : '不適合';
}
