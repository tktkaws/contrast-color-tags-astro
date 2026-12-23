# contrast-color-tags-astro

どの背景色でも、文字色が WCAG 2.2 AA（4.5:1 以上）を満たすタグのデモ。

- `/`：CSS の `contrast-color()` で白か黒を選ぶ
- `/luminance`：JavaScript で相対輝度を計算し、希望の文字色を必要な分だけ調整する

```sh
npm install
npm run dev      # 開発サーバー
npm test         # 計算ロジックのテスト
npm run check    # 型チェック
npm run build    # dist/ に出力
```
