import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const GRID = 40 // coverage is tracked on a 40x40 grid, so it survives resizes
const LO = 0.15, HI = 0.85 // the "center" region of the viewport
const GOAL = 0.55

// A soft, uneven brush: several overlapping blobs, stamped with random rotation.
function makeBrush() {
  const s = 128
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * 6.28, d = Math.random() * 14
    const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 34 + Math.random() * 16
    const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r)
    gr.addColorStop(0, 'rgba(0,0,0,.8)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.beginPath()
    g.arc(x, y, r, 0, 6.28)
    g.fill()
  }
  return c
}

function paintPaper(ctx, w, h) {
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(190,24,36,.06)' // faint printed dots, like wrapping paper
  for (let y = 18, row = 0; y < h; y += 34, row++)
    for (let x = row % 2 ? 36 : 18; x < w; x += 36) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.28); ctx.fill() }
  const sheen = ctx.createLinearGradient(0, 0, w, h)
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, 'rgba(225,230,240,.35)'); sheen.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h)
}

export default function ScratchRevealCanvas({ active, skip, onStart, onRevealed }) {
  const ref = useRef(null)
  const live = useRef({ active: false, reveal: () => {} })
  const cb = useRef({ onStart, onRevealed })

  useEffect(() => { cb.current = { onStart, onRevealed } }, [onStart, onRevealed])
  useEffect(() => { live.current.active = active }, [active])
  useEffect(() => { if (skip) live.current.reveal() }, [skip])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const brush = makeBrush()
    const cells = new Uint8Array(GRID * GRID)
    let w = 0, h = 0, R = 36, drawing = false, last = null, done = false, started = false

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nw = canvas.clientWidth, nh = canvas.clientHeight
      if (!nw || !nh) return
      let snap = null
      if (started && canvas.width) { // keep what's already scratched
        snap = document.createElement('canvas')
        snap.width = canvas.width
        snap.height = canvas.height
        snap.getContext('2d').drawImage(canvas, 0, 0)
      }
      w = nw; h = nh
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      R = Math.min(52, Math.max(26, Math.min(w, h) * 0.06))
      if (snap) ctx.drawImage(snap, 0, 0, w, h)
      else paintPaper(ctx, w, h)
    }

    const mark = (x, y) => {
      const r = R * 0.75
      for (let iy = Math.max(0, Math.floor(((y - r) / h) * GRID)); iy <= Math.min(GRID - 1, Math.floor(((y + r) / h) * GRID)); iy++)
        for (let ix = Math.max(0, Math.floor(((x - r) / w) * GRID)); ix <= Math.min(GRID - 1, Math.floor(((x + r) / w) * GRID)); ix++)
          if (Math.hypot(((ix + 0.5) / GRID) * w - x, ((iy + 0.5) / GRID) * h - y) <= r) cells[iy * GRID + ix] = 1
    }
    const coverage = () => {
      let hit = 0, tot = 0
      for (let iy = Math.ceil(LO * GRID); iy < Math.floor(HI * GRID); iy++)
        for (let ix = Math.ceil(LO * GRID); ix < Math.floor(HI * GRID); ix++) { tot++; hit += cells[iy * GRID + ix] }
      return hit / tot
    }

    const reveal = () => {
      if (done) return
      done = true
      drawing = false
      canvas.style.pointerEvents = 'none' // hero underneath is interactive right away
      gsap.to(canvas, { opacity: 0, scale: 1.04, duration: 1.1, ease: 'power2.out', onComplete: () => cb.current.onRevealed?.() })
    }
    live.current.reveal = reveal

    const stamp = (x, y) => {
      const s = R * 2 * (0.9 + Math.random() * 0.25)
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.translate(x, y)
      ctx.rotate(Math.random() * 6.28)
      ctx.drawImage(brush, -s / 2, -s / 2, s, s)
      ctx.restore()
      mark(x, y)
    }
    const pt = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }

    const down = (e) => {
      if (!live.current.active || done) return
      try { canvas.setPointerCapture(e.pointerId) } catch { /* not supported */ }
      drawing = true
      last = pt(e)
      stamp(...last)
      if (!started) { started = true; cb.current.onStart?.() }
    }
    const move = (e) => {
      if (!drawing || done) return
      const [x, y] = pt(e)
      const dist = Math.hypot(x - last[0], y - last[1])
      const steps = Math.max(1, Math.ceil(dist / (R * 0.35)))
      for (let i = 1; i <= steps; i++) stamp(last[0] + ((x - last[0]) * i) / steps, last[1] + ((y - last[1]) * i) / steps)
      last = [x, y]
      if (coverage() >= GOAL) reveal()
    }
    const up = () => { drawing = false }

    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(canvas)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    return () => {
      ro.disconnect()
      gsap.killTweensOf(canvas)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [])

  return <canvas ref={ref} className="scratch" aria-hidden="true" />
}
