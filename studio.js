(() => {
  const root = document.documentElement
  const english = document.querySelector('#en-switch')
  const chinese = document.querySelector('#zh-switch')
  const description = document.querySelector('meta[name="description"]')
  const defaultTitle = document.title
  const defaultDescription = description.content
  const copy = document.querySelector('.copy')
  const feedback = document.querySelector('.feedback')

  function setLanguage(zh) {
    root.lang = zh ? 'zh-CN' : 'en'
    english.setAttribute('aria-pressed', String(!zh))
    chinese.setAttribute('aria-pressed', String(zh))
    document.title = zh ? 'Inkfinch / Lab · 我的 AI 协作实验室' : defaultTitle
    description.content = zh
      ? '体验 FreightLint，探索 PERMA 霜线营地，了解 Muse、Antigravity 与 Codex 的建议分工和交接流程。'
      : defaultDescription
    document.querySelectorAll('[data-label]').forEach(element => {
      const labels = element.dataset.label.split('|')
      element.setAttribute('aria-label', labels[zh ? 1 : 0])
    })
    feedback.textContent = ''
  }

  // A shared link can select a language without writing a preference to storage.
  const lang = new URLSearchParams(location.search).get('lang')
  setLanguage(lang === 'zh' || lang === 'zh-CN' || (lang !== 'en' && /^zh/i.test(navigator.language)))
  for (const button of [english, chinese]) {
    button.addEventListener('click', () => {
      const zh = button === chinese
      setLanguage(zh)
      if (/^https?:$/.test(location.protocol)) {
        const url = new URL(location.href)
        url.searchParams.set('lang', zh ? 'zh' : 'en')
        history.replaceState(null, '', url)
      }
    })
  }

  if (navigator.clipboard?.writeText) {
    copy.hidden = false
    copy.addEventListener('click', async () => {
      const manifest = 'https://weishanyang0510-star.github.io/agents.json'
      try {
        await navigator.clipboard.writeText(manifest)
        feedback.textContent = root.lang === 'en' ? 'Manifest URL copied.' : '已复制清单网址。'
      } catch {
        feedback.textContent = manifest
      }
    })
  }
})()
