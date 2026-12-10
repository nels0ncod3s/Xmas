import { useEffect, useRef } from 'react'

function makeSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.85)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return c
}
const rand = (a, b) => a + Math.random() * (b - a)

// `publish` makes this canvas write the smoothed tilt to --tilt on <html>,
// which the rest of the page uses for parallax.
export default function Snow({ tiltRef, className = 'snow', density = 5500, size = 1, publish = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const sprite = makeSprite()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1
    let w = 0, h = 0, flakes = [], angle = 0, raf = 0, last = performance.now()

    const make = (anywhere) => ({ x: rand(0, w), y: anywhere ? rand(0, h) : -20, z: Math.random(), phase: rand(0, 6.28) })
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(Math.min(260, Math.max(50, (w * h) / density)))
      flakes = Array.from({ length: n }, () => make(true))
    }
    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      angle += ((tiltRef.current ?? 0) * 0.9 - angle) * (1 - Math.exp(-dt * 3))
      const slope = Math.tan(angle)
      if (publish) document.documentElement.style.setProperty('--tilt', angle.toFixed(3))
      const lo = Math.min(0, -h * slope)
      const hi = w + Math.max(0, -h * slope)
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        const fall = (35 + f.z * 95) * motion
        f.phase += dt * (0.6 + f.z)
        f.y += fall * dt
        f.x += (fall * slope + Math.sin(f.phase) * 14 * (0.4 + f.z)) * dt
        if (f.y > h + 20) { f.y = -20; f.x = rand(lo, hi) }
        if (f.x > w + 20) f.x = -20
        else if (f.x < -20) f.x = w + 20
        const r = (2 + f.z * 7) * size
        ctx.globalAlpha = 0.3 + f.z * 0.6
        ctx.drawImage(sprite, f.x - r, f.y - r, r * 2, r * 2)
      }
      raf = requestAnimationFrame(frame)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [tiltRef, density, size, publish])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
