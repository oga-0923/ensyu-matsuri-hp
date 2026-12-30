const D = JSON.parse(document.getElementById('dict').textContent)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }
let lang = 'ja'
function setLang(l) {
  lang = D[l] ? l : 'ja'
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  $$('[data-i]').forEach(e => { e.textContent = D[lang][e.dataset.i]; if (e.tagName !== 'OPTION') e.innerHTML = e.innerHTML.replace(/\n/g, '<br>') })
  $$('[data-ja]').forEach(e => { e.textContent = lang === 'ja' || lang === 'zh' ? e.dataset.ja : e.dataset.en })
  $('#lang').value = lang; store.set('lang', lang)
}
$('#lang').onchange = e => setLang(e.target.value)
setLang(store.get('lang') || 'ja')

// 三日間の時刻表
$$('.board').forEach(b => {
  const items = $$('.v', b), cells = $$('.cell', b), limit = +b.dataset.limit
  const st = { f: b.dataset.fest, y: '', d: '', s: '' }
  const draw = () => {
    const base = items.filter(i => (!st.f || i.dataset.f === st.f) && (!st.y || i.dataset.y === st.y))
    cells.forEach(c => {
      const k = base.filter(i => i.dataset.d === c.dataset.d && i.dataset.s.includes(c.dataset.s)).length
      $('em', c).textContent = k; c.disabled = !k
      c.setAttribute('aria-pressed', st.d === c.dataset.d && st.s === c.dataset.s)
      c.setAttribute('aria-label', `${D[lang]['d' + c.dataset.d]} ${D[lang][c.dataset.s]} ${k}`)
    })
    const hit = base.filter(i => !st.d || (i.dataset.d === st.d && i.dataset.s.includes(st.s)))
    items.forEach(i => { i.hidden = true })
    ;(limit ? hit.slice(0, limit) : hit).forEach(i => { i.hidden = false })
    $('.none', b).hidden = hit.length > 0
  }
  cells.forEach(c => c.onclick = () => { const on = st.d === c.dataset.d && st.s === c.dataset.s; st.d = on ? '' : c.dataset.d; st.s = on ? '' : c.dataset.s; draw() })
  $$('select', b).forEach(s => s.onchange = () => { st[s.dataset.k] = s.value; st.d = st.s = ''; draw() })
  $('#lang').addEventListener('change', draw)
  draw()
})

$$('.when button').forEach(b => b.onclick = () => {
  $$('.when button').forEach(x => x.setAttribute('aria-pressed', x === b))
  $$('.sky').forEach(i => i.classList.toggle('on', i.dataset.s === b.dataset.s))
})

// 押したときだけYouTubeを読み込む
const dlg = $('#player')
document.addEventListener('click', e => {
  const a = e.target.closest('[data-yt]')
  if (!a || e.metaKey || e.ctrlKey || !location.protocol.startsWith('http')) return
  e.preventDefault()
  dlg.classList.toggle('tall', 'tall' in a.dataset)
  const f = document.createElement('iframe')
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?rel=0&hl=${lang}`
  f.allow = 'fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true
  f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = a.textContent.trim()
  $('.fr').replaceChildren(f); $('#onyt').href = a.href; dlg.showModal()
})
$('#close').onclick = () => dlg.close()
dlg.onclick = e => { if (e.target === dlg) dlg.close() }
dlg.onclose = () => $('.fr').replaceChildren()

// お問い合わせ文（どこにも送信しない）
const req = $('#req')
if (req) {
  const make = () => { const v = Object.fromEntries(new FormData(req)); return `遠州祭りOffice様\n${v.kind}について連絡しました。\n\nお名前：${v.name}${v.when ? `\n動画・祭りの名前：${v.when}` : ''}\n内容：${v.body}` }
  const draw = () => { $('#msg').textContent = make() }
  req.oninput = draw; req.onsubmit = e => e.preventDefault(); draw()
  $('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(make()) } catch { const r = document.createRange(); r.selectNodeContents($('#msg')); getSelection().removeAllRanges(); getSelection().addRange(r); if (!document.execCommand('copy')) return }
    const s = $('#copy span'); s.textContent = D[lang].copied; setTimeout(() => { s.textContent = D[lang].copy }, 2000)
  }
}
