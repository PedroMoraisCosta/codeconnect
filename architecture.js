// Base URL da raiz do site, deduzida da localização deste script.
const BASE = new URL('.', document.currentScript.src).href

// id do placeholder -> ficheiro a injetar
const PLACEHOLDERS = {
  'header-placeholder': 'header/header.html',
  'index-section-placeholder': 'index/index-section.html',
  'clientes-section-placeholder': 'clientes/clientes-section.html',
  'funcionamento-section-placeholder': 'funcionamento/funcionamento-section.html',
  'precario-placas-section-placeholder': 'precario/precario-placas-section.html',
  'precario-cartoes-section-placeholder': 'precario/precario-cartoes-section.html',
  'top-logo-placeholder': 'top-logo/top-logo.html',
  'stars-placeholder': 'stars/stars.html',
  'google-placeholder': 'google-review/google.html',
  'whatsapp-placeholder': 'whatsapp/whatsapp.html',
  'whatsapp-float-placeholder': 'whatsapp/whatsapp-float.html',
  'email-placeholder': 'email/email.html',
  'contacts-placeholder': 'dashboards/contacts.html',
  'video-placeholder': 'video/video.html',
  'cartoes-placeholder': 'cartoes/cartoes.html',
  'placas-placeholder': 'placas/placas.html',
  'placas-modelo-placeholder': 'placas/placas-model.html',
  'menuonline-section-placeholder': 'menuonspot/menuonline-section.html',
  'empresa-placeholder': 'empresa/empresa.html',
  'shortcuts-placeholder': 'shortcuts/shortcuts.html'
}

// classe do holder (criado por placas.html) -> SVG a injetar
const HOLDERS = {
  '.circle-holder': 'placas/circle.html',
  '.hands-holder': 'placas/hands.html',
  '.star-holder': 'placas/estrelas.html',
  '.logo-holder': 'placas/logo.html',
  '.title-holder': 'placas/title.html'
}

// vídeo por defeito de video/video.html; um placeholder pode trocá-lo com data-video-id
const DEFAULT_VIDEO_ID = 'uMT9iAI9ZDc'

const cache = {}
const fetchHtml = path =>
  (cache[path] ??= fetch(BASE + path).then(res => {
    if (!res.ok) throw new Error(`${res.status} ${path}`)
    return res.text()
  }))

// Injeta `path` em todos os elementos que correspondem a `selector`
const inject = (selector, path) =>
  fetchHtml(path)
    .then(html => document.querySelectorAll(selector).forEach(el => {
        el.innerHTML = el.dataset.videoId ? html.replaceAll(DEFAULT_VIDEO_ID, el.dataset.videoId) : html
      }))
    .catch(err => console.error('Erro ao carregar', path, err))

async function buildArchitecture (callback) {
  // Cada ronda carrega em paralelo os placeholders presentes no DOM; as secções
  // injetadas podem trazer novos placeholders, que são tratados na ronda seguinte.
  const done = new Set()
  while (true) {
    const pending = Object.keys(PLACEHOLDERS).filter(id => !done.has(id) && document.getElementById(id))
    if (!pending.length) break
    pending.forEach(id => done.add(id))
    await Promise.all(pending.map(id => inject('#' + id, PLACEHOLDERS[id])))
  }

  await Promise.all(Object.entries(HOLDERS).map(([sel, path]) => inject(sel, path)))

  if (typeof window.setupScrollBehavior !== 'function') {
    await new Promise(resolve => {
      const s = document.createElement('script')
      s.src = BASE + 'scriptscroll.js'
      s.onload = s.onerror = resolve
      document.body.appendChild(s)
    })
  }
  if (typeof window.setupScrollBehavior === 'function') window.setupScrollBehavior()

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash)
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 200)
  }

  if (typeof loadLanguage === 'function' && typeof getLanguage === 'function') {
    loadLanguage(getLanguage())
  }
  if (window.AOS) AOS.refresh()

  if (typeof callback === 'function') callback()
}
