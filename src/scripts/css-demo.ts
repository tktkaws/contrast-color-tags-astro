import { blackOrWhite } from '../lib/contrast';
import { bindColorField, bindTagName, byId, showRatio } from './dom';

const probe = byId('probe');
const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;

/** ブラウザーが実際に使っている文字色を HEX で読み取る */
function readTextColor(element: Element) {
  // rgb() 以外の表記で返っても扱えるよう、1px 塗って RGB 値を読む
  context.fillStyle = getComputedStyle(element).color;
  context.fillRect(0, 0, 1, 1);
  const rgb = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
  return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function update() {
  const background = getBackground();
  probe.style.setProperty('--tag-bg', background);
  // contrast-color() に未対応のブラウザーだけが使う
  probe.style.setProperty('--tag-fg', blackOrWhite(background));

  const textColor = readTextColor(probe);
  showRatio('white', '#ffffff', background, textColor === '#ffffff');
  showRatio('black', '#000000', background, textColor === '#000000');
}

const getBackground = bindColorField('background', update);
bindTagName();
byId('support').textContent = CSS.supports('color', 'contrast-color(white)')
  ? 'このブラウザーは contrast-color() に対応しています。'
  : 'このブラウザーは contrast-color() に未対応のため、JavaScript で選んだ白か黒を採用しています。';
update();
