import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Satin bow, drawn as separate parts so each can move when it unties.
const P = {
  tailL: 'M140 128 L96 214 L119 205 L127 226 L157 140Z',
  tailR: 'M160 128 L204 214 L181 205 L173 226 L143 140Z',
  loopL: 'M146 118 C110 40 30 28 24 88 C20 140 96 150 146 118Z',
  loopR: 'M154 118 C190 40 270 28 276 88 C280 140 204 150 154 118Z',
  inL: 'M138 113 C112 64 54 54 50 92 C48 124 100 128 138 113Z',
  inR: 'M162 113 C188 64 246 54 250 92 C252 124 200 128 162 113Z',
}

export default function GiftRibbon({ onUntie, onCleared }) {
  const root = useRef(null)
  const ctx = useRef(null)
  const idle = useRef(null)
  const busy = useRef(false)

  // Idle cue: a gentle pulse with a shimmer sweeping across the bow.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ctx.current = gsap.context(() => {
      if (reduce) return
      idle.current = gsap.timeline({ repeat: -1 })
        .to('.bow-art', { scale: 1.045, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1, transformOrigin: '50% 50%' })
        .fromTo('.shine', { x: -90 }, { x: 360, duration: 1.1, ease: 'power1.inOut' }, 0.2)
        .to({}, { duration: 1.4 })
    }, root)
    return () => ctx.current.revert()
  }, [])

  const untie = () => {
    if (busy.current) return
    busy.current = true
    try { onUntie?.() } catch (e) { console.warn(e) } // first, so sound and tilt still count as part of the tap
    idle.current?.kill()
    ctx.current.add(() => {
      gsap.set('.shine-g', { opacity: 0 })
      gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: onCleared })
        .to('.bow-art', { scale: 1, duration: 0.15 })
        .to('.knot', { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, 0)
        .to('.loopL', { rotation: -16, scaleX: 0.88, duration: 0.35, transformOrigin: '100% 60%' }, 0.1)
        .to('.loopR', { rotation: 16, scaleX: 0.88, duration: 0.35, transformOrigin: '0% 60%' }, 0.1)
        .to('.tailL', { rotation: -9, y: 10, duration: 0.35, transformOrigin: '80% 0%' }, 0.1)
        .to('.tailR', { rotation: 9, y: 10, duration: 0.35, transformOrigin: '20% 0%' }, 0.1)
        .to('.loopL', { x: -50, scaleX: 0.1, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .to('.loopR', { x: 50, scaleX: 0.1, opacity: 0, duration: 0.5, ease: 'power2.in' }, '<')
        .to('.tailL', { x: -40, y: 150, rotation: -40, opacity: 0, duration: 0.6, ease: 'power2.in' }, '<0.05')
        .to('.tailR', { x: 40, y: 150, rotation: 40, opacity: 0, duration: 0.6, ease: 'power2.in' }, '<')
        .to('.knot', { scale: 0, rotation: 90, opacity: 0, duration: 0.35, ease: 'back.in(2)', transformOrigin: '50% 50%' }, '<0.15')
        .to('.rv', { yPercent: -105, duration: 0.9, ease: 'power3.inOut' }, '+=0.05')
        .to('.rh', { xPercent: -105, duration: 0.9, ease: 'power3.inOut' }, '<0.1')
    })
  }

  return (
    <div className="ribbons" ref={root}>
      <div className="rv" />
      <div className="rh" />
      <button type="button" className="bow" onClick={untie} aria-label="Untie the bow">
        <svg className="bow-art" viewBox="0 0 300 240" aria-hidden="true">
          <defs>
            <linearGradient id="satinA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff6262" /><stop offset=".45" stopColor="#d4202c" /><stop offset="1" stopColor="#7d0a11" /></linearGradient>
            <linearGradient id="satinB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6262" /><stop offset=".45" stopColor="#d4202c" /><stop offset="1" stopColor="#7d0a11" /></linearGradient>
            <linearGradient id="shineG" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <clipPath id="bowClip">{Object.values(P).map((d) => <path key={d} d={d} />)}<rect x="130" y="100" width="40" height="46" rx="14" /></clipPath>
          </defs>
          <path className="tailL" d={P.tailL} fill="url(#satinA)" />
          <path className="tailR" d={P.tailR} fill="url(#satinB)" />
          <g className="loopL"><path d={P.loopL} fill="url(#satinA)" /><path d={P.inL} fill="#8c0d14" opacity=".55" /></g>
          <g className="loopR"><path d={P.loopR} fill="url(#satinB)" /><path d={P.inR} fill="#8c0d14" opacity=".55" /></g>
          <rect className="knot" x="130" y="100" width="40" height="46" rx="14" fill="url(#satinA)" />
          <g className="shine-g" clipPath="url(#bowClip)">
            <rect className="shine" x="-90" y="-20" width="46" height="300" fill="url(#shineG)" transform="rotate(20 150 120)" />
          </g>
        </svg>
      </button>
    </div>
  )
}
