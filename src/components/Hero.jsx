import { useEffect, useRef } from 'react'
import Snow from './Snow.jsx'
import './Hero.css'

const COLORS = ['#ff4d4d', '#ffd166', '#3ddc84', '#4da3ff', '#ff8fd0']
const BULBS = Array.from({ length: 15 }, (_, i) => i / 14)
const clamp = (n) => Math.min(1, Math.max(0, n))

// A tall wrapper with a sticky stage. As you scroll, the window opens
// until the view outside fills the whole screen.
export default function Hero({ tiltRef }) {
  const wrap = useRef(null)
  const stage = useRef(null)

  useEffect(() => {
    const el = stage.current
    let raf = 0
    const update = () => {
      raf = 0
      const W = el.clientWidth, H = el.clientHeight
      const wh = Math.min(H * 0.72, 640)
      const ww = Math.min(W * 0.82, wh * 0.66)
      const p = clamp(-wrap.current.getBoundingClientRect().top / (wrap.current.offsetHeight - H))
      const o = clamp(p / 0.6)
      const e = o * o * (3 - 2 * o)
      const l0 = (W - ww) / 2, t0 = (H - wh) / 2 - H * 0.03, b0 = H - wh - t0
      const set = (k, v) => el.style.setProperty(k, v)
      set('--wl', l0 * (1 - e) - 30 * e + 'px')
      set('--wt', t0 * (1 - e) - 30 * e + 'px')
      set('--wb', b0 * (1 - e) - 30 * e + 'px')
      set('--wr', ww * 0.42 * (1 - e) + 'px')
      set('--ww0', ww + 'px')
      set('--e', e)
      set('--p', p)
      set('--tf', 1 - clamp((p - 0.7) / 0.3))
      document.documentElement.style.setProperty('--gs', clamp((p - 0.6) / 0.4))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="hero" ref={wrap}>
      <div className="stage" ref={stage}>
        <div className="scene">
          <div className="sky">
            <div className="stars" />
            <div className="town" />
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
      </div>
    </section>
  )
}
