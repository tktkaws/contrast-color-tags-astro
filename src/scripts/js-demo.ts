import { contrastRatio, ensureContrast } from '../lib/contrast';
import { bindColorField, bindTagName, byId, showResult } from './dom';

const tags = document.querySelectorAll<HTMLElement>('.contrast-tag');

function update() {
  const background = getBackground();
  const desired = getDesired();
  const textColor = ensureContrast(desired, background);

  for (const tag of tags) {
    tag.style.setProperty('--tag-bg', background);
    tag.style.setProperty('--tag-fg', textColor);
  }

  showResult(contrastRatio(textColor, background), textColor);
  showAdjustment(desired, textColor, contrastRatio(desired, background));
}

function showAdjustment(desired: string, textColor: string, desiredRatio: number) {
  const before = `希望色 ${desired.toUpperCase()} は ${desiredRatio.toFixed(2)}:1`;
  byId('adjustment').textContent =
    desired === textColor
      ? `${before} で基準を満たすため、そのまま使っています。`
      : `${before} で基準に届かないため、明度を調整しました。`;
}

const getBackground = bindColorField('background', () => update());
const getDesired = bindColorField('desired', () => update());
bindTagName();
update();
