import { AA_NORMAL_TEXT, blackOrWhite, contrastRatio } from '../lib/contrast';
import { bindColorField, bindTagName, byId } from './dom';

const tags = document.querySelectorAll<HTMLElement>('.contrast-tag');
const candidates = document.querySelectorAll<HTMLElement>('[data-candidate]');
const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;

/** ブラウザーが実際に使っている文字色を HEX で読み取る */
function readTextColor(element: Element) {
  // rgb() 以外の表記で返っても扱えるよう、1px 塗って RGB 値を読む
  context.fillStyle = getComputedStyle(element).color;
  context.fillRect(0, 0, 1, 1);
  const rgb = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
  return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** 白文字と黒文字の比を両方表示し、実際に使われた方に印を付ける */
function showRatios(background: string, textColor: string) {
  for (const candidate of candidates) {
    const color = candidate.dataset.candidate!;
    const ratio = contrastRatio(color, background);
    candidate.toggleAttribute('data-adopted', color === textColor);
    candidate.querySelector('[data-ratio]')!.textContent = ratio.toFixed(2);
    candidate.querySelector('[data-verdict]')!.textContent = ratio >= AA_NORMAL_TEXT ? '適合' : '不適合';
  }
}

function update() {
  const background = getBackground();
  for (const tag of tags) {
    tag.style.setProperty('--tag-bg', background);
    // contrast-color() に未対応のブラウザーだけが使う
    tag.style.setProperty('--tag-fg', blackOrWhite(background));
  }

  showRatios(background, readTextColor(tags[0]));
}

const getBackground = bindColorField('background', update);
bindTagName();
byId('support').textContent = CSS.supports('color', 'contrast-color(white)')
  ? 'このブラウザーは contrast-color() に対応しています。'
  : 'このブラウザーは contrast-color() に未対応のため、JavaScript で選んだ白か黒を表示しています。';
update();
