const graphs = new WeakMap()

// One graph per media element also survives React StrictMode's effect replay.
export function startBackgroundMusic(audio, {
  events = window,
  AudioContextClass = window.AudioContext || window.webkitAudioContext,
  raf = requestAnimationFrame,
  cancelRaf = cancelAnimationFrame,
  now = () => performance.now(),
} = {}) {
  let alive = true, pending = false, fading = false, failed = false, frame = 0
  let graph = graphs.get(audio)
  if (!graph && AudioContextClass) {
    try {
      const context = new AudioContextClass()
      const source = context.createMediaElementSource(audio)
      const gain = context.createGain()
      source.connect(gain).connect(context.destination)
      graph = { context, gain }
      graphs.set(audio, graph)
    } catch { /* Fall back to the media element's own volume control. */ }
  }
  const setLevel = value => {
    if (graph) graph.gain.gain.value = value
    else audio.volume = value
  }
  audio.loop = true
  audio.volume = graph ? 1 : 0
  setLevel(0)
  const interactions = ['pointerdown', 'touchend', 'click', 'keydown']
  const removeInteractions = () => interactions.forEach(type => events.removeEventListener(type, attempt, true))
  const fade = () => {
    if (!alive || failed || fading || audio.paused || (graph && graph.context.state !== 'running')) return
    fading = true
    removeInteractions()
    const started = now()
    const tick = () => {
      if (!alive) return
      const t = Math.min(1, (now() - started) / 2000)
      setLevel(.25 * t * t * (3 - 2 * t))
      if (t < 1) frame = raf(tick)
    }
    frame = raf(tick)
  }
  function attempt() {
    if (!alive || failed || fading) return
    // Resume is called synchronously inside the user gesture when needed.
    if (graph?.context.state === 'suspended') graph.context.resume().then(fade).catch(() => {})
    if (pending) return
    pending = true
    try {
      Promise.resolve(audio.play()).then(() => {
        pending = false
        fade()
      }).catch(error => {
        pending = false
        if (alive && error.name !== 'NotAllowedError' && error.name !== 'AbortError') stopOnError()
      })
    } catch { pending = false }
  }
  function stopOnError() {
    failed = true
    removeInteractions()
    cancelRaf(frame)
    setLevel(0)
  }
  audio.addEventListener('playing', fade)
  audio.addEventListener('error', stopOnError)
  graph?.context.addEventListener('statechange', fade)
  interactions.forEach(type => events.addEventListener(type, attempt, { capture:true, passive:true }))
  attempt()
  return () => {
    alive = false
    removeInteractions()
    cancelRaf(frame)
    audio.removeEventListener('playing', fade)
    audio.removeEventListener('error', stopOnError)
    graph?.context.removeEventListener('statechange', fade)
    setLevel(0)
    audio.pause()
  }
}
