import fs from 'node:fs'
import { site, links, sponsors, festivals, popular, legoShorts } from './config.mjs'
import { createHash } from 'node:crypto'
import { t, langs } from './src/i18n.mjs'
const out = new URL('./docs/', import.meta.url)
const src = new URL('./src/', import.meta.url)
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(new URL('matsuri/', out), { recursive: true })
fs.cpSync(new URL('img/', src), new URL('img/', out), { recursive: true })
fs.cpSync(new URL('fonts/', src), new URL('fonts/', out), { recursive: true })
// 中身が変わると番号も変わる。前の版がスマホに残っていても、必ず新しいファイルが読まれる
const hash = b => createHash('sha1').update(b).digest('hex').slice(0, 8)
const ver = f => `${f}?v=${hash(fs.readFileSync(new URL(f, src)))}`
const css = fs.readFileSync(new URL('style.css', src), 'utf8').replace(/fonts\/[\w-]+\.woff2/g, ver)
fs.writeFileSync(new URL('style.css', out), css)
fs.copyFileSync(new URL('app.js', src), new URL('app.js', out))
fs.writeFileSync(new URL('.nojekyll', out), '')

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
for (const [k, v] of Object.entries(t)) if (v.length !== langs.length) throw Error(`i18n ${k}: ${v.length}`)
const br = s => esc(s).replace(/\n/g, '<br>')
const T = k => { if (!t[k]) throw Error('i18n missing ' + k); return `<span data-i="${k}">${br(t[k][0])}</span>` }
// 見出し。--n は日本語のいちばん長い行の字数（画面幅に収める計算に使う）
const H = (k, tag = 'h2', cls = '') => `<${tag}${cls} style="--n:${Math.max(...t[k][0].split('\n').map(l => l.length))}">${T(k)}</${tag}>`
const F = Object.fromEntries(festivals.map(f => [f.id, f]))
const vids = []
let cur
for (const line of fs.readFileSync(new URL('./data/videos.txt', import.meta.url), 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  if (line[0] === '@') { const [f, year] = line.slice(1).split(' '); if (!F[f]) throw Error(line); cur = { f, year }; continue }
  const m = line.match(/^(\S{11}) (\S+) ([0-3]) (\S+) (.+)$/); if (!m) throw Error(line)
  vids.push({ ...cur, id: m[1], dur: m[2], day: m[3], slot: m[4] === '-' ? '' : m[4], label: m[5] })
}
if (new Set(vids.map(v => v.id)).size !== vids.length) throw Error('動画IDの重複')
const V = Object.fromEntries(vids.map(v => [v.id, v]))
const place = (ja, en) => `<span data-ja="${esc(ja)}" data-en="${esc(en)}">${esc(ja)}</span>`
const fname = f => place(f.ja, f.en)
const ext = 'target="_blank" rel="noopener"'

const card = (v, note = '') => `<li class="v" data-f="${v.f}" data-y="${v.year}" data-d="${v.day}" data-s="${v.slot}"><a href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" ${ext}><span class="th"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" width="320" height="180" alt="" loading="lazy"><i>${v.dur}</i></span><b>${esc(v.label)}</b><small>${fname(F[v.f])} <span class="nb">${v.year}${v.day > 0 ? ` <span data-i="d${v.day}">${t['d' + v.day][0]}</span>` : ''}</span>${note}</small></a></li>`

// トップのスライドショー。並びと説明は data/photos.txt
const photos = fs.readFileSync(new URL('./data/photos.txt', import.meta.url), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => l.split('|').map(x => x.trim()))
for (const [id] of photos) for (const x of ['', 'm', 't']) if (!fs.existsSync(new URL(`img/s/${id}${x}.jpg`, src))) throw Error(`写真がない ${id}${x}.jpg`)
if (new Set(photos.map(p => p[0])).size !== photos.length) throw Error('写真番号の重複')
const slides = () => `<section class="shashin" id="shashin">${H('sh_h')}
<div class="stage" role="group" aria-roledescription="slideshow" tabindex="0" aria-describedby="sh_p"><div class="ph on"><img class="bg" src="~/img/s/${photos[0][0]}t.jpg" alt=""><img class="fg" src="~/img/s/${photos[0][0]}.jpg" srcset="~/img/s/${photos[0][0]}m.jpg 900w, ~/img/s/${photos[0][0]}.jpg 1600w" sizes="100vw" alt="${esc(photos[0][1])}" loading="lazy"></div><div class="ph"><img class="bg" alt=""><img class="fg" alt=""></div><p class="held">${T('sh_stop')}</p></div>
<div class="bar"><p class="cap"><b data-ja="${esc(photos[0][1])}" data-en="${esc(photos[0][2])}">${esc(photos[0][1])}</b><span dir="ltr"><i>1</i> / ${photos.length}</span></p><p class="hint" id="sh_p">${T('sh_p')}</p></div>
<div class="strip" dir="ltr">${photos.map(([id, ja, en], i) => `<a href="~/img/s/${id}.jpg" data-n="${id}" data-cj="${esc(ja)}" data-ce="${esc(en)}" aria-label="${i + 1}${ja ? ' ' + esc(ja) : ''}"${i ? '' : ' aria-current="true"'}><img src="~/img/s/${id}t.jpg" alt="" loading="lazy"></a>`).join('')}</div></section>`

// 三日間の時刻表。home/videosは祭りを選べ、祭りページは固定
function board({ fest, limit, list }) {
  const years = [...new Set(list.map(v => v.year))].sort().reverse()
  const S = ['a', 'h', 'y', 'n']
  return `<div class="board" data-fest="${fest || ''}" data-limit="${limit || 0}">
<div class="picks">${fest ? '' : `<label>${T('fest')}<select data-k="f"><option value="" data-i="all">すべて</option>${festivals.filter(f => list.some(v => v.f === f.id)).map(f => `<option value="${f.id}" data-ja="${f.ja}" data-en="${f.en}">${f.ja}</option>`).join('')}</select></label>`}
<label${years.length > 1 ? '' : ' hidden'}>${T('year')}<select data-k="y"><option value="" data-i="all">すべて</option>${years.map(y => `<option>${y}</option>`).join('')}</select></label></div>
<div class="grid" role="group"><span></span>${S.map(s => `<span class="col ${s}">${T(s)}</span>`).join('')}
${[1, 2, 3].filter(d => !fest || list.some(v => v.slot && +v.day === d)).map(d => `<span class="row">${T('d' + d)}</span>` + S.map(s => `<button class="cell ${s}" data-d="${d}" data-s="${s}" aria-pressed="false"><span class="lamp"><em>0</em></span></button>`).join('')).join('\n')}</div>
<ul class="vs">${list.map(v => card(v)).join('')}</ul><p class="none" hidden>${T('none')}</p></div>`
}

const nav = [['index.html', 'home'], ['videos.html', 'nav_v'], ['index.html#matsuri', 'nav_f'], ['work.html', 'nav_w']]
const dict = JSON.stringify(Object.fromEntries(langs.map(([l], i) => [l, Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v[i]]))]))).replace(/</g, '\\u003c')
function page(path, { title, desc, body, img = 'yu.jpg', cls = '' }) {
  const up = path.includes('/') ? '../' : ''
  const fix = s => s.replaceAll('~/', up)
  const url = site.url ? site.url.replace(/\/?$/, '/') : ''
  fs.writeFileSync(new URL(path, out), fix(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${site.proposal ? '<meta name="robots" content="noindex,nofollow">' : ''}<meta name="theme-color" content="#16213f">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">${url ? `<meta property="og:image" content="${url}img/${img}"><link rel="canonical" href="${url}${path === 'index.html' ? '' : path}">` : ''}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="~/img/icon.jpg"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&family=Ma+Shan+Zheng&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap"><link rel="preload" href="~/${ver('fonts/kouzan.woff2')}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="~/style.css?v=${hash(css)}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: '遠州祭りOffice', sameAs: [links.youtube, links.instagram, links.tiktok] })}</script></head>
<body class="${cls}">${site.proposal ? `<p class="teian">${T('teian')}</p>` : ''}<header class="top"><a class="brand" href="~/index.html"><img src="~/img/icon.jpg" alt="" width="40" height="40"><img class="moji" src="~/img/ensyu.png" alt="遠州" width="592" height="312"><span>祭り<i>Office</i></span></a><select id="lang" aria-label="Language">${langs.map(([l, n]) => `<option value="${l}">${n}</option>`).join('')}</select></header>
<nav class="tabs">${nav.map(([h, k]) => `<a href="~/${h}"${(k === 'nav_f' ? path.startsWith('matsuri') : h === path) ? ' aria-current="page"' : ''}>${T(k)}</a>`).join('')}</nav>
<main>${body}</main>
<footer><div class="wrap"><p class="brand"><img class="moji" src="~/img/ensyu.png" alt="遠州" width="592" height="312"><span>祭り<i>Office</i></span></p><nav><a href="${links.youtube}" ${ext}>YouTube</a><a href="${links.instagram}" ${ext}>Instagram</a><a href="${links.tiktok}" ${ext}>TikTok</a><a href="${links.form}" ${ext}>${T('formlink')}</a><a href="~/work.html">${T('nav_w')}</a></nav><p>${T('rights')}</p></div></footer>
<dialog id="player"><div class="fr"></div><p><a class="btn line" id="onyt" ${ext}>${T('onyt')}</a><button class="btn line" id="close">${T('close')}</button></p></dialog>
<script type="application/json" id="dict">${dict}</script><script src="~/${ver('app.js')}"></script></body></html>`))
}
const views = c => (c.endsWith('万') ? Math.round(parseFloat(c) * 10) + 'K' : c) + ' views'
const kinen = vids.filter(v => v.f === 'kinen')

page('index.html', { title: '遠州祭りOffice｜森町・袋井・掛川の祭りと屋台の動画', desc: t.lead[0], cls: 'home', body: `
<section class="hero">${['a', 'h', 'y', 'n'].map(s => `<img class="sky${s === 'y' ? ' on' : ''}" data-s="${s}" src="~/img/top-${{ a: 'asa', h: 'hiru', y: 'yu', n: 'yoru' }[s]}.jpg" alt="">`).join('')}
<h1>${T('h1')}</h1><div class="say"><p>${T('lead')}</p><p class="acts"><a class="btn red" href="#jikoku">${T('find')}</a><a class="btn line" href="${links.youtube}" ${ext}>${T('ch')}</a></p></div>
<div class="when" role="group">${['a', 'h', 'y', 'n'].map(s => `<button data-s="${s}" aria-pressed="${s === 'y'}">${T(s)}</button>`).join('')}</div></section>
${slides()}
<section class="miryoku">${H('mi_h')}<ul>${[['0xfUMsnmHtA', 'asa', 'mi1'], ['wKzPpd2qdFg', 'neri', 'mi2'], ['50SheG7Ep24', 'maiko', 'mi3'], ['HBazwTAKYoE', 'tenno', 'mi4']].map(([id, im, k]) => `<li><a href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" ${ext}><img src="~/img/${im}.jpg" alt="" loading="lazy"><span><b>${T(k)}</b><small>${fname(F[V[id].f])} ${V[id].year}</small></span></a></li>`).join('')}</ul></section>
<section class="wrap" id="jikoku">${H('tt_h')}<p class="lede">${T('tt_p')}</p>${board({ list: vids, limit: 8 })}<p><a class="more" href="~/videos.html">${T('all_v')}</a></p></section>
<section class="wrap" id="matsuri">${H('fest_h')}<p class="lede">${T('fest_p')}</p><ol class="fests">${festivals.filter(f => f.m).map(f => `<li class="${f.id}"><a href="~/matsuri/${f.id}.html"><img src="~/img/${f.photo || f.id}.jpg" alt="" loading="lazy" style="object-position:${f.photoPos || f.pos || '50% 50%'}"><span class="tx"><b>${fname(f)}</b><small>${place(f.place, f.placeEn)}</small><time>${f.date}</time></span></a></li>`).join('')}</ol></section>
<section class="fushime"><img src="~/img/kinen.jpg" alt="" loading="lazy"><div>${H('k_h')}<p>${T('k_p')}</p><ul>${kinen.map(v => `<li><a href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" ${ext}>${esc(v.label)}</a></li>`).join('')}</ul><a class="btn red" href="~/matsuri/kinen.html">${T('k_c')}</a></div></section>
<section class="wrap">${H('pop_h')}<ul class="vs pop">${popular.map(([id, c]) => card(V[id], ` <span class="nb">・ ${place(c + '回', views(c))}</span>`)).join('')}</ul></section>
<section class="ie"><div class="wrap"><div>${H('ie_h')}<p>${T('ie_p')}</p><ul class="shorts">${legoShorts.map(([id, l]) => `<li><a href="https://www.youtube.com/shorts/${id}" data-yt="${id}" data-tall ${ext}><img src="https://i.ytimg.com/vi/${id}/oardefault.jpg" alt="" loading="lazy"><b>${esc(l)}</b></a></li>`).join('')}</ul></div><img class="poster" src="~/img/poster.jpg" alt="令和八年 遠州家のまつりのポスター" loading="lazy"></div></section>
<section class="ch"><img src="~/img/banner.jpg" alt="" loading="lazy"><div class="wrap">${H('ch_h')}<ul>${[['YouTube', links.youtube, 'yt_p'], ['Instagram', links.instagram, 'ig_p'], ['TikTok', links.tiktok, 'tk_p']].map(([a, h, k]) => `<li><a href="${h}" ${ext}><b>${a}</b><span>${T(k)}</span></a></li>`).join('')}</ul></div></section>` })

page('videos.html', { title: '動画一覧｜遠州祭りOffice', desc: '遠州の祭りの動画を、祭り・年・日・時間帯からさがせます。', body: `<section class="wrap first">${H('tt_h', 'h1', ' class="pt"')}<p class="lede">${T('tt_p')}</p>${board({ list: vids })}</section>` })

for (const f of festivals) {
  const list = vids.filter(v => v.f === f.id), sp = sponsors[f.id]
  page(`matsuri/${f.id}.html`, { img: (f.photo || f.id) + '.jpg', title: `${f.ja}（${f.place}）の動画と屋台｜遠州祭りOffice`, desc: `${f.place}の${f.ja}。${f.date ? f.date + 'の記録など、' : ''}動画${list.length}本を掲載しています。`, body: `
<section class="fhero"><img src="~/img/${f.photo || f.id}.jpg" alt="" style="object-position:${f.photoPos || f.pos || '50% 50%'}"><div class="wrap"><h1 style="--n:${f.ja.length}">${fname(f)}</h1><p>${place(f.place, f.placeEn)}${f.date ? `<time>${f.date}</time>` : ''}</p></div></section>
<section class="wrap">${list.length > 4 && list.some(v => v.slot && v.day > 0) ? `${H('tt_h')}<p class="lede">${T('tt_p')}</p>${board({ fest: f.id, list })}` : `${H(f.id === 'kinen' ? 'kv_h' : 'tt_h')}<ul class="vs">${list.map(v => card(v)).join('')}</ul>`}</section>
${f.yatai.length ? `<section class="wrap">${H('yatai_h')}<p class="lede">${T('yatai_p')}</p><ul class="yatai">${f.yatai.map(([a, b]) => `<li><b>${a}</b><small>${b}</small></li>`).join('')}</ul></section>` : ''}
${sp ? `<section class="wrap"><div class="spon"><a href="${esc(sp.url)}" target="_blank" rel="sponsored noopener"><small>PR</small><h3>${esc(sp.name)}</h3><p>${esc(sp.text)}</p></a></div></section>` : ''}
<section class="wrap"><nav class="others">${festivals.filter(x => x !== f).map(x => `<a href="~/matsuri/${x.id}.html">${fname(x)}</a>`).join('')}</nav><p class="quiet"><a href="~/work.html">${T('ask')}</a></p></section>` })
}

const kinds = ['w_a', 'w_b', 'w_o']
page('work.html', { img: 'kinen.jpg', title: '質問・ご意見｜遠州祭りOffice', desc: t.w_p[0].replace('\n', ''), body: `
<section class="fhero work"><img src="~/img/kinen.jpg" alt=""><div class="wrap"><h1>${T('w_h')}</h1><p>${T('w_p')}</p></div></section>
<section class="wrap jobs">${[['w_a', 'two'], ['w_b', 'lantern']].map(([k, im]) => `<article><img src="~/img/${im}.jpg" alt="" loading="lazy"><div>${H(k + 'h')}<p>${T(k + 'p')}</p></div></article>`).join('')}</section>
<section class="wrap ask" id="soudan"><div>${H('form_h')}<p>${T('form_p')}</p><p class="acts"><a class="btn line" href="${links.form}" ${ext}>${T('formlink')}</a></p></div><form id="req"><label>${T('f_kind')}<select name="kind">${kinds.map(k => `<option value="${t[k][0]}" data-i="${k}">${t[k][0]}</option>`).join('')}</select></label><label>${T('f_name')}<input name="name" autocomplete="name"></label><label>${T('f_when')}<input name="when"></label><label>${T('f_body')}<textarea name="body" rows="4"></textarea></label><pre id="msg" lang="ja" dir="ltr"></pre><p class="acts"><button class="btn red" type="button" id="copy">${T('copy')}</button><a class="btn line" href="${links.dm}" ${ext}>${T('dm')}</a></p></form></section>` })
if (site.url && !site.proposal) fs.writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'videos.html', 'work.html', ...festivals.map(f => `matsuri/${f.id}.html`)].map(p => `<url><loc>${site.url.replace(/\/?$/, '/')}${p}</loc></url>`).join('')}</urlset>`)
console.log(`${vids.length}本 / ${festivals.length + 3}ページ`)
