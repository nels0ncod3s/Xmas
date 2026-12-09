import { useEffect, useRef } from 'react'

// One soft white dot, drawn once and stamped for every flake.
function makeSprite() {
  const size = 64
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.85)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return c
}

const rand = (min, max) => min + Math.random() * (max - min)

export default function Snow({ tiltRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const sprite = makeSprite()
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const motion = reduceMotion ? 0.25 : 1

    let w = 0
    let h = 0
    let flakes = []
    let angle = 0 // smoothed fall angle in radians (0 = straight down)
    let raf = 0
    let last = performance.now()

    const makeFlake = (anywhere) => ({
      x: rand(0, w),
      y: anywhere ? rand(0, h) : -20,
      z: Math.random(), // 0 = far away, 1 = close to the screen
      phase: rand(0, Math.PI * 2),
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(260, Math.max(70, (w * h) / 5500)))
      flakes = Array.from({ length: count }, () => makeFlake(true))
    }

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      // Ease toward the target tilt so the snow swings instead of snapping.
      const target = (tiltRef.current ?? 0) * 0.9 // up to ~50 degrees
      angle += (target - angle) * (1 - Math.exp(-dt * 3))
      const slope = Math.tan(angle)
      canvas.parentElement.style.setProperty('--tilt', angle.toFixed(3))

      // Spawn wider than the screen so tilted snow still fills the corners.
      const spawnLo = Math.min(0, -h * slope)
      const spawnHi = w + Math.max(0, -h * slope)

      ctx.clearRect(0, 0, w, h)

      for (const f of flakes) {
        const fall = (35 + f.z * 95) * motion
        f.phase += dt * (0.6 + f.z)
        f.y += fall * dt
        f.x += (fall * slope + Math.sin(f.phase) * 14 * (0.4 + f.z)) * dt

        if (f.y > h + 20) {
          f.y = -20
          f.x = rand(spawnLo, spawnHi)
        }
        if (f.x > w + 20) f.x = -20
        else if (f.x < -20) f.x = w + 20

        const r = 2 + f.z * 7
        ctx.globalAlpha = 0.3 + f.z * 0.6
        ctx.drawImage(sprite, f.x - r, f.y - r, r * 2, r * 2)
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [tiltRef])

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />
}
