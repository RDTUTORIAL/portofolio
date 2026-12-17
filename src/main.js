const root = document.getElementById('root')
const textControls = document.querySelectorAll('#portfolio a, #portfolio summary')

function showTextPortfolio(error) {
  if (error instanceof Error) console.error('Unable to load the 3D portfolio', error)
  document.documentElement.classList.remove('interactive')
  for (const control of textControls) control.removeAttribute('tabindex')
  root.hidden = true
}

async function start() {
  if (new URLSearchParams(location.search).get('view') === 'text') return

  // An external link to a service or project should land on readable content.
  const target = document.getElementById(location.hash.slice(1))
  if (target?.closest('#portfolio')) {
    const url = new URL(location.href)
    url.searchParams.set('view', 'text')
    history.replaceState(history.state, '', url)
    return
  }

  // Avoid downloading React and the scene on devices without WebGL 2.
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  if (!gl) return
  gl.getExtension('WEBGL_lose_context')?.loseContext()

  document.documentElement.classList.add('interactive')
  // Screen readers can browse the text. The first Tab opens its visible version.
  for (const control of textControls) control.tabIndex = -1
  root.addEventListener('webglcontextcreationerror', showTextPortfolio, { capture: true, once: true })
  const [{ createElement, StrictMode }, { createRoot }, { default: App }] = await Promise.all([
    import('react'), import('react-dom/client'),
    import.meta.env.MODE === 'badung'
      ? import('./badung/Badung.jsx')
      : import('./App.jsx'),
  ])
  createRoot(root, { onUncaughtError: showTextPortfolio }).render(
    createElement(StrictMode, null, createElement(App)),
  )
}

start().catch(showTextPortfolio)
