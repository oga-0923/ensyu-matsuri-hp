# 遠州祭りOffice 公式HP

`node build.mjs` で `docs/` に出力（依存パッケージなし）。

- `config.mjs` … リンク、フォロワー数、祭りの情報、協賛、会員・グッズのURL
- `data/videos.txt` … 動画の追加は1行（ID 長さ 日 時間帯 見出し）
- `src/i18n.mjs` … 11言語の文言（公開前にネイティブの確認を推奨）

動画はYouTubeの埋め込みで、押したときだけ読み込む。`file://` では再生できないので、サーバー経由で確認する。

提案用のページです。正式公開のときは `config.mjs` の `site.proposal` を `false` にする（帯とnoindexが外れ、sitemapが出る）。
