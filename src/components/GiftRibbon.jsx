import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const CX = 0.34, CY = 0.44, N = 56 // where the ribbons cross (matches --cx/--cy in the CSS)
const sm = (x) => x * x * (3 - 2 * x)

// A ribbon drawn as a wavy strip. t (0..1) is how far it has been pulled away:
// the whole ribbon slides along its length while a wave runs down it, like a snake.
function ribbonPath(kind, t, W, H) {
  const L = (kind === 'v' ? H : W) + 160
  const amp = 30 * sm(Math.min(1, t * 3))
  let d = ''
  for (let i = 0; i <= N; i++) {
    const m = -80 + (L * i) / N
    const pos = m - t * L * 1.05
    const wave = amp * Math.sin(m * 0.014 - t * 14)
    const [x, y] = kind === 'v' ? [W * CX + wave, pos] : [pos, H * CY + wave]
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  return d
}
// Layered strokes give the satin look: dark edge, red body, bright centre, thin highlight.
const LAYERS = [['#7d0a11', 1, 1], ['#c8202b', 0.78, 1], ['#ff5d58', 0.42, 0.9], ['#ffc0bb', 0.12, 0.55]]

// One side of the bow. The right side is the same art, mirrored.
const Tail = () => (
  <>
    <path d="M141 130 C128 160 104 190 88 222 L112 214 L120 236 C134 206 150 168 158 138Z" fill="url(#gA)" />
    <path d="M146 138 C136 166 116 194 104 214" stroke="#ff9a94" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".4" />
  </>
)
const Loop = () => (
  <>
    <path d="M146 120 C118 44 34 22 22 82 C14 138 92 156 146 120Z" fill="url(#gA)" />
    <path d="M136 117 C114 66 54 52 47 88 C43 120 96 134 136 117Z" fill="url(#gIn)" />
    <path d="M30 74 C42 42 96 44 124 88" stroke="#ffa49e" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".5" />
  </>
)
const MIRROR = 'translate(300 0) scale(-1 1)'
const BITS = Array.from({ length: 10 }, (_, i) => i)

export default function GiftRibbon({ onUntie, onCleared }) {
  const root = useRef(null)
  const ctx = useRef(null)
  const idle = useRef(null)
  const busy = useRef(false)
  const prog = useRef({ v: 0, h: 0 }) // how far each ribbon has been pulled away
  const [dim, setDim] = useState({ w: 0, h: 0 })
  const rw = Math.min(76, Math.max(34, Math.min(dim.w, dim.h) * 0.085))

  const draw = () => {
    if (!dim.w || !root.current) return
    for (const k of ['v', 'h']) {
      const d = ribbonPath(k, prog.current[k], dim.w, dim.h)
      root.current.querySelectorAll('.rb-' + k).forEach((el) => el.setAttribute('d', d))
    }
  }
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setDim({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(root.current)
    return () => ro.disconnect()
  }, [])
  useEffect(draw) // repaint after any size change

  // Idle cue: the bow breathes, with a small sparkle catching the light now and then.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ctx.current = gsap.context(() => {
      gsap.set('.glint', { svgOrigin: '72 58', scale: 0 })
      gsap.set('.bit', { opacity: 0 })
      if (reduce) return
      idle.current = gsap.timeline({ repeat: -1 })
        .to('.bow-art', { scale: 1.04, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1, transformOrigin: '50% 50%' })
        .to('.glint', { scale: 1, rotation: 90, duration: 0.45, ease: 'back.out(2)' }, 0.5)
        .to('.glint', { scale: 0, rotation: 180, duration: 0.35, ease: 'power2.in' }, 1.0)
        .to({}, { duration: 1.2 })
    }, root)
    return () => ctx.current.revert()
  }, [])

  const untie = () => {
    if (busy.current) return
    busy.current = true
    try { onUntie?.() } catch (e) { console.warn(e) } // first, so sound and tilt still count as part of the tap
    idle.current?.kill()
    ctx.current.add(() => {
      gsap.set('.glint', { scale: 0 })
      gsap.timeline({ onComplete: onCleared })
        // 1. a little tug on the bow
        .to('.bow-art', { scale: 1.06, y: -5, duration: 0.16, ease: 'power2.out' })
        .to('.bow-art', { keyframes: { rotation: [-3, 3, -2, 1, 0] }, duration: 0.3, ease: 'sine.inOut' })
        // 2. the tails are pulled: they whip out, the loops sag, the knot works loose
        .addLabel('pull')
        .to('.tailL', { x: -26, y: 8, rotation: -34, scaleY: 1.18, svgOrigin: '146 130', duration: 0.55, ease: 'elastic.out(1,0.55)' }, 'pull')
        .to('.tailR', { x: 26, y: 8, rotation: 34, scaleY: 1.18, svgOrigin: '154 130', duration: 0.55, ease: 'elastic.out(1,0.55)' }, 'pull')
        .to('.loopL', { rotation: -24, scaleX: 0.85, scaleY: 0.92, svgOrigin: '146 120', duration: 0.45, ease: 'power2.out' }, 'pull')
        .to('.loopR', { rotation: 24, scaleX: 0.85, scaleY: 0.92, svgOrigin: '154 120', duration: 0.45, ease: 'power2.out' }, 'pull')
        .to('.knot', { scale: 1.12, rotation: -10, svgOrigin: '150 125', duration: 0.3, ease: 'power2.out' }, 'pull')
        // 3. it lets go: every piece tumbles away under gravity
        .addLabel('free', 'pull+=0.5')
        .to('.loopL', { x: -60, y: 300, rotation: -85, opacity: 0, duration: 0.85, ease: 'power2.in' }, 'free')
        .to('.loopR', { x: 60, y: 300, rotation: 85, opacity: 0, duration: 0.85, ease: 'power2.in' }, 'free+=0.04')
        .to('.tailL', { x: -110, y: 340, rotation: -100, opacity: 0, duration: 0.85, ease: 'power2.in' }, 'free+=0.02')
        .to('.tailR', { x: 110, y: 340, rotation: 100, opacity: 0, duration: 0.85, ease: 'power2.in' }, 'free+=0.06')
        .to('.knot', { y: 280, rotation: 150, scale: 0.55, opacity: 0, duration: 0.7, ease: 'power2.in' }, 'free+=0.05')
        .fromTo('.bit', { x: 0, y: 0, scale: 0.2, opacity: 1 }, { x: (i) => Math.cos(i * 0.628) * 80, y: (i) => Math.sin(i * 0.628) * 80, scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out' }, 'free')
        // 4. the ribbons are pulled free, snaking away across the paper
        .to(prog.current, { v: 1, duration: 1.05, ease: 'power3.in', onUpdate: draw }, 'free+=0.15')
        .to(prog.current, { h: 1, duration: 1.05, ease: 'power3.in', onUpdate: draw }, 'free+=0.3')
    })
  }

  return (
    <div className="ribbons" ref={root}>
      <svg className="ribbon-svg" aria-hidden="true">
        {['v', 'h'].map((k) => (
          <g key={k} fill="none" strokeLinejoin="round">
            {LAYERS.map(([c, f, o], i) => <path key={i} className={'rb-' + k} stroke={c} strokeWidth={rw * f} opacity={o} />)}
          </g>
        ))}
      </svg>
      <button type="button" className="bow" onClick={untie} aria-label="Untie the bow">
        <svg className="bow-art" viewBox="0 0 300 240" aria-hidden="true">
          <defs>
            <linearGradient id="gA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6a64" /><stop offset=".5" stopColor="#d4202c" /><stop offset="1" stopColor="#8c0d14" /></linearGradient>
            <linearGradient id="gIn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b3121c" /><stop offset="1" stopColor="#5e0710" /></linearGradient>
            <radialGradient id="gKnot" cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#ff8a82" /><stop offset=".5" stopColor="#d4202c" /><stop offset="1" stopColor="#6e0912" /></radialGradient>
            <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" /></filter>
          </defs>
          <g className="tailL"><Tail /></g>
          <g className="tailR"><g transform={MIRROR}><Tail /></g></g>
          <g className="loopL"><Loop /></g>
          <g className="loopR"><g transform={MIRROR}><Loop /></g></g>
          <g className="knot">
            <ellipse cx="150" cy="130" rx="30" ry="26" fill="#3a0006" opacity=".45" filter="url(#soft)" />
            <path d="M128 108 C134 97 166 97 172 108 C179 120 179 134 172 145 C166 153 134 153 128 145 C121 134 121 120 128 108Z" fill="url(#gKnot)" />
            <path d="M135 104 C143 122 143 133 137 149" stroke="#6e0912" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".6" />
            <path d="M165 104 C157 122 157 133 163 149" stroke="#6e0912" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".6" />
            <path d="M150 101 C155 118 155 134 150 150" stroke="#ff9d97" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".45" />
            <path d="M133 108 C142 100 158 100 167 108" stroke="#ffc2bd" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".75" />
          </g>
          {BITS.map((i) => <circle key={i} className="bit" cx="150" cy="125" r="3.2" fill={i % 2 ? '#ffd166' : '#ff4d4d'} />)}
          <path className="glint" d="M72 46 L74.4 55.6 L84 58 L74.4 60.4 L72 70 L69.6 60.4 L60 58 L69.6 55.6Z" fill="#fff" />
        </svg>
      </button>
    </div>
  )
}
