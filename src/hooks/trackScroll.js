// Calls onUpdate(p) with a smoothed 0..1 progress through a tall wrapper
// whose first child is a sticky stage. The easing is what makes scroll-driven
// scenes feel fluid instead of jumpy.
export function trackScroll(wrap, onUpdate) {
  let cur = null
  let raf = 0
  const target = () => {
    const range = wrap.offsetHeight - wrap.firstElementChild.clientHeight
    return Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / range))
  }
  const loop = () => {
    const t = target()
    cur = cur === null ? t : cur + (t - cur) * 0.12
    if (Math.abs(t - cur) < 0.0005) cur = t
    onUpdate(cur)
    raf = cur === t ? 0 : requestAnimationFrame(loop)
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
  loop()
  window.addEventListener('scroll', kick, { passive: true })
  window.addEventListener('resize', kick)
  return () => {
    window.removeEventListener('scroll', kick)
    window.removeEventListener('resize', kick)
    cancelAnimationFrame(raf)
  }
}
