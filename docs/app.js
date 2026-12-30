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

// 写真のスライドショー。2秒見せて0.5秒で切り替える（フェードの長さは style.css の .ph）。見えている間だけ進む
const show = $('.shashin')
if (show) {
  const STAY = 2000, FADE = 500, HOLD = 300
  const links = $$('.strip a', show), strip = $('.strip', show), stage = $('.stage', show), cap = $('.cap b', show)
  let layers = $$('.ph', show), n = 0, req = 0, timer, seen = false, on = !matchMedia('(prefers-reduced-motion:reduce)').matches, down = null, holdT
  const set = (img, id) => { img.sizes = '100vw'; img.srcset = `img/s/${id}m.jpg 900w, img/s/${id}.jpg 1600w`; img.src = `img/s/${id}.jpg` }
  const load = async k => { const im = new Image(); set(im, links[(k + links.length) % links.length].dataset.n); try { await im.decode() } catch {} }
  const wait = (ms = STAY) => { clearTimeout(timer); if (on && seen && !down && !document.hidden) timer = setTimeout(() => go(n + 1), ms) }
  const go = async to => {
    clearTimeout(timer)
    const my = ++req, k = (to + links.length) % links.length, a = links[k]
    await load(k)
    if (my !== req) return
    const [cur, nxt] = layers, fg = $('.fg', nxt)
    fg.loading = 'eager'; set(fg, a.dataset.n); $('.bg', nxt).src = `img/s/${a.dataset.n}t.jpg`
    try { await fg.decode() } catch {}
    if (my !== req) return
    n = k
    fg.alt = a.dataset.cj; cur.classList.remove('on'); nxt.classList.add('on'); layers = [nxt, cur]
    cap.dataset.ja = a.dataset.cj; cap.dataset.en = a.dataset.ce; cap.textContent = lang === 'ja' || lang === 'zh' ? a.dataset.cj : a.dataset.ce
    $('.cap i', show).textContent = k + 1
    links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true')
    strip.scrollTo({ left: a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' })
    load(k + 1)
    wait(FADE + STAY)
  }
  links.forEach((a, i) => a.onclick = e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(i) })
  // 横に払うと写真が変わる。押さえている間は止まり、離すとまた進む（マウスでも同じ）
  const still = v => stage.classList.toggle('still', v)
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button) return
    down = { x: e.clientX, y: e.clientY }; clearTimeout(timer); req++
    stage.setPointerCapture(e.pointerId)
    holdT = setTimeout(() => still(true), HOLD)
  })
  const up = e => {
    if (!down || !e.isPrimary) return
    const dx = e.clientX - down.x, dy = e.clientY - down.y
    down = null; clearTimeout(holdT); still(!on)
    if (e.type === 'pointerup' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(n + (dx < 0 ? 1 : -1))
    else wait()
  }
  stage.addEventListener('pointerup', up)
  stage.addEventListener('pointercancel', up)
  stage.addEventListener('contextmenu', e => { if (down) e.preventDefault() })
  stage.addEventListener('dragstart', e => e.preventDefault())
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(n + (e.key === 'ArrowRight' ? 1 : -1)) }
    if (e.key === ' ') { e.preventDefault(); on = !on; still(!on); wait() }
  })
  new IntersectionObserver(([e]) => { if (seen !== e.isIntersecting) { seen = e.isIntersecting; wait() } }, { threshold: .35 }).observe(stage)
  document.addEventListener('visibilitychange', () => wait())
  load(1)
}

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
