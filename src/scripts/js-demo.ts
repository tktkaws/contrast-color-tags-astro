import { pickTextColor } from '../lib/contrast';
import { bindColorField, bindTagName, byId, showRatio } from './dom';

function update() {
  const background = getBackground();
  const light = getLight();
  const dark = getDark();
  const textColor = pickTextColor(light, dark, background);

  const candidates = { light, dark, white: '#ffffff', black: '#000000' };
  // 設定色が白や黒と同じときは、先にある設定色の方を採用と表示する
  const adopted = Object.entries(candidates).find(([, color]) => color === textColor)?.[0];
  for (const [key, color] of Object.entries(candidates)) {
    showRatio(key, color, background, key === adopted);
  }
  showReason(adopted);
}

function showReason(adopted?: string) {
  byId('reason').textContent =
    adopted === 'light' || adopted === 'dark'
      ? `${adopted === 'light' ? '明るい' : '暗い'}文字色が 4.5:1 以上なので、そのまま採用しています。`
      : `設定した文字色はどちらも 4.5:1 に届かないため、${adopted === 'white' ? '白' : '黒'}を採用しています。`;
}

const getBackground = bindColorField('background', () => update());
const getLight = bindColorField('light', () => update());
const getDark = bindColorField('dark', () => update());
bindTagName();
update();
