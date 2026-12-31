# てらだファミリークリニック ホームページ

確認用の仮サイトです。検索結果に出ない設定(noindex)にしています。

- 直す: `src/data/` の中を直し、`node build.mjs --public` を実行すると `public/` が作り直されます。外部パッケージは使いません。
- 仮ページとして公開する: `npx firebase-tools hosting:channel:deploy kari --expires 30d`
- 公開先: Firebase Hosting(プロジェクト `terada-family-clinic`)
