import { useEffect, useRef } from 'react'
import Snow from './Snow.jsx'
import { trackScroll } from '../hooks/trackScroll.js'
import './Hero.css'

const COLORS = ['#ff4d4d', '#ffd166', '#3ddc84', '#4da3ff', '#ff8fd0']
const BULBS = Array.from({ length: 15 }, (_, i) => i / 14)
const clamp = (n) => Math.min(1, Math.max(0, n))
const ease = (o) => (o < 0.5 ? 4 * o * o * o : 1 - (-2 * o + 2) ** 3 / 2)

export default function Hero({ tiltRef }) {
  const wrap = useRef(null)
  const stage = useRef(null)

  useEffect(() => {
    const el = stage.current
    return trackScroll(wrap.current, (p) => {
      const W = el.clientWidth, H = el.clientHeight
      const wh = Math.min(H * 0.72, 640)
      const ww = Math.min(W * 0.82, wh * 0.66)
      const e = ease(clamp(p / 0.5)) // window opens
      const l0 = (W - ww) / 2, t0 = (H - wh) / 2 - H * 0.03, b0 = H - wh - t0
      const set = (k, v) => el.style.setProperty(k, v)
      set('--wl', l0 * (1 - e) - 30 * e + 'px')
      set('--wt', t0 * (1 - e) - 30 * e + 'px')
      set('--wb', b0 * (1 - e) - 30 * e + 'px')
      set('--wr', ww * 0.42 * (1 - e) + 'px')
      set('--ww0', ww + 'px')
      set('--e', e)
      set('--p', p)
      set('--c', clamp((p - 0.5) / 0.5)) // camera pushes in
      set('--tf', 1 - clamp((p - 0.55) / 0.3))
      set('--nf', clamp((p - 0.82) / 0.18)) // sky settles into the page colour
      document.documentElement.style.setProperty('--gs', clamp((p - 0.7) / 0.3))
    })
  }, [])

  return (
    <section className="hero" ref={wrap}>
      <div className="stage" ref={stage}>
        <div className="scene">
          <div className="sky">
            <div className="stars" />
            <span className="sleigh"><span>🦌🛷</span></span>
            <div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
            <div className="town" />
          </div>
          <div className="wing" aria-hidden="true">
            <svg viewBox="0 0 300 110">
              <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fa3c4" /><stop offset="1" stopColor="#3a4a6b" /></linearGradient></defs>
              <path d="M0 110V62C90 44 210 20 300 6V18C220 46 130 80 70 110Z" fill="url(#wg)" />
            </svg>
            <i />
          </div>
          <Snow tiltRef={tiltRef} publish density={7000} />
          <h1 className="title">
            <small>Next stop:</small>
            <span>Merry</span> <span>Christmas</span>
          </h1>
        </div>
        <div className="bezel"><div className="shade" /></div>
        <div className="lights" aria-hidden="true">
          <svg viewBox="0 0 100 70" preserveAspectRatio="none"><path d="M0 0Q50 112 100 0" /></svg>
          {BULBS.map((t, i) => (
            <i key={i} className="bulb" style={{ left: t * 100 + '%', top: 224 * t * (1 - t) + 'px', '--c': COLORS[i % 5], animationDelay: i * 0.3 + 's' }} />
          ))}
        </div>
        <p className="hint">Swipe up to land</p>
        <div className="nightfade" />
      </div>
    </section>
  )
}
