# 遠州祭りOffice 公式HP

## [▶ ホームページを開く](https://oga-0923.github.io/ensyu-matsuri-hp/)

画像を押しても開きます。

<a href="https://oga-0923.github.io/ensyu-matsuri-hp/"><img src="readme/pc.jpg" alt="パソコンで見たトップページ" width="72%"></a> <a href="https://oga-0923.github.io/ensyu-matsuri-hp/"><img src="readme/sp.jpg" alt="スマホで見たトップページ" width="22%"></a>

[動画](https://oga-0923.github.io/ensyu-matsuri-hp/videos.html) ・ [祭り（森の祭り）](https://oga-0923.github.io/ensyu-matsuri-hp/matsuri/mori.html) ・ [撮影・協賛](https://oga-0923.github.io/ensyu-matsuri-hp/work.html)

## 編集のしかた

`node build.mjs` で `docs/` に出力（依存パッケージなし）。

- `config.mjs` … リンク、フォロワー数、祭りの情報、協賛
- `data/videos.txt` … 動画の追加は1行（ID 長さ 日 時間帯 見出し）
- `src/i18n.mjs` … 11言語の文言（公開前にネイティブの確認を推奨）

動画はYouTubeの埋め込みで、押したときだけ読み込む。`file://` では再生できないので、サーバー経由で確認する。

提案用のページです。正式公開のときは `config.mjs` の `site.proposal` を `false` にする（帯とnoindexが外れ、sitemapが出る）。
