# contrast-color-tags-astro

どの背景色でも、文字色が WCAG 2.2 AA（4.5:1 以上）を満たすタグのデモ。

- `/`：CSS の `contrast-color()` で白か黒を選ぶ
- `/luminance`：JavaScript で相対輝度を計算し、設定した明暗 2 色から文字色を選ぶ。4.5:1 に届かなければ白か黒にする

```sh
npm install
npm run dev      # 開発サーバー
npm test         # 計算ロジックのテスト
npm run check    # 型チェック
npm run build    # dist/ に出力
```

## デプロイ

Cloudflare Workers の静的アセットとして配信する。設定は `cloudflare.config.ts` にある。

- GitHub 連携（Workers Builds）：ビルドコマンド `npm run build`、デプロイコマンド `npx cf deploy ./dist`
- 手元から：`npx cf auth login` でログインし、`npm run deploy`
