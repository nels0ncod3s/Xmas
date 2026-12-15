import { useEffect, useRef } from 'react'
import gsap from 'gsap'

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
      const tl = gsap.timeline({ onComplete: onCleared })
      tl.to('.bow-art', { scale: 0.95, y: 3, duration: 0.14, ease: 'power2.out' }) // little squash before the pull
        // 1. pull the tails: the loops tighten and the knot twists
        .addLabel('pull')
        .to('.tailL', { x: -34, y: 10, rotation: -26, scaleY: 1.22, svgOrigin: '146 130', duration: 0.5, ease: 'power3.out' }, 'pull')
        .to('.tailR', { x: 34, y: 10, rotation: 26, scaleY: 1.22, svgOrigin: '154 130', duration: 0.5, ease: 'power3.out' }, 'pull')
        .to('.loopL', { rotation: -12, scaleX: 0.8, svgOrigin: '146 120', duration: 0.5, ease: 'power2.out' }, 'pull')
        .to('.loopR', { rotation: 12, scaleX: 0.8, svgOrigin: '154 120', duration: 0.5, ease: 'power2.out' }, 'pull')
        .to('.knot', { rotation: 18, scaleX: 0.82, scaleY: 0.92, svgOrigin: '150 125', duration: 0.5, ease: 'power2.out' }, 'pull')
        // 2. the knot slips: loops snap shut, tails slide out
        .addLabel('slip')
        .to(['.loopL', '.loopR'], { scaleX: 0.06, scaleY: 0.06, opacity: 0, duration: 0.35, ease: 'power3.in' }, 'slip')
        .to('.knot', { rotation: 200, scaleX: 0, scaleY: 0, opacity: 0, duration: 0.4, ease: 'back.in(2)' }, 'slip+=0.05')
        .to('.tailL', { x: -90, y: 200, rotation: -70, opacity: 0, duration: 0.55, ease: 'power2.in' }, 'slip')
        .to('.tailR', { x: 90, y: 200, rotation: 70, opacity: 0, duration: 0.55, ease: 'power2.in' }, 'slip')
        .fromTo('.bit', { x: 0, y: 0, scale: 0.2, opacity: 1 }, { x: (i) => Math.cos(i * 0.628) * 80, y: (i) => Math.sin(i * 0.628) * 80, scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out' }, 'slip+=0.15')
        // 3. a tug, then the ribbons are yanked clean away
        .addLabel('yank', 'slip+=0.4')
        .to('.rv', { keyframes: [{ yPercent: 5, duration: 0.2, ease: 'power2.out' }, { yPercent: -110, skewX: -4, duration: 0.7, ease: 'power4.in' }] }, 'yank')
        .to('.rh', { keyframes: [{ xPercent: 4, duration: 0.2, ease: 'power2.out' }, { xPercent: -110, skewY: 2, duration: 0.7, ease: 'power4.in' }] }, 'yank+=0.12')
    })
  }

  return (
    <div className="ribbons" ref={root}>
      <div className="rv" />
      <div className="rh" />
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
