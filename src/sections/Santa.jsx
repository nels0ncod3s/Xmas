import { useEffect, useRef } from 'react'
import { trackScroll } from '../hooks/trackScroll.js'

const PICS = [
  { cap: 'slow mornings', e: '☕', bg: '#d9a066', src: '/photos/1.jpg', pos: { left: '4%', top: '9%' }, rot: -6, d: 1.6 },
  { cap: 'snow days', e: '⛄', bg: '#8fb8de', src: '/photos/2.jpg', pos: { right: '4%', top: '17%' }, rot: 5, d: 1 },
  { cap: 'full tables', e: '🍗', bg: '#c9694f', src: '/photos/3.jpg', pos: { left: '5%', bottom: '4%' }, rot: 4, d: 0.7 },
  { cap: 'good lights', e: '✨', bg: '#6b5fb5', src: '/photos/4.jpg', pos: { right: '5%', bottom: '7%' }, rot: -5, d: 1.3 },
]
const clamp = (n) => Math.min(1, Math.max(0, n))
const ease = (o) => (o < 0.5 ? 2 * o * o : 1 - (-2 * o + 2) ** 2 / 2)

// Scroll slowly: the wax seal cracks, the flap lifts, the letter slides up, then the photos land.
export default function Santa() {
  const wrap = useRef(null)
  const stage = useRef(null)

  useEffect(() => {
    const el = stage.current
    return trackScroll(wrap.current, (p) => {
      const f = ease(clamp((p - 0.07) / 0.22))
      const set = (k, v) => el.style.setProperty(k, v)
      set('--s', clamp(p / 0.07)) // seal cracks
      set('--f', f) // flap opens
      set('--l', ease(clamp((p - 0.27) / 0.4))) // letter rises
      set('--z', ease(clamp((p - 0.62) / 0.2))) // letter settles forward
      set('--r', clamp((p - 0.74) / 0.22)) // photos land
      el.classList.toggle('open', f > 0.5) // once past vertical, the flap sits behind the letter
    })
  }, [])

  return (
    <section className="santa" id="santa" ref={wrap}>
      <div className="sstage" ref={stage}>
        <div className="env">
          <div className="eshadow" />
          <div className="eback" />
          <div className="lwrap">
            <article className="letter">
              <i className="stamp">MERRY<br />XMAS<br />25.12</i>
              <h2>Dear Santa,</h2>
              <p>This year I’d like more of these. Nothing wrapped, nothing big.</p>
              <p className="sign">xoxo</p>
            </article>
          </div>
          <div className="efront">
            <svg viewBox="0 0 100 68" preserveAspectRatio="none"><path d="M0 68 50 39.4 100 68M0 0 50 39.4 100 0" /></svg>
          </div>
          <div className="flap">
            <div className="fa" />
            <div className="fb" />
            <div className="seal"><i className="sl" /><i className="sr" /></div>
          </div>
        </div>
        {PICS.map((p, i) => (
          <figure key={i} className="pola" style={{ ...p.pos, '--rot': p.rot + 'deg', '--d': p.d, '--i': i }}>
            <div className="photo" style={{ background: p.bg }}>
              <span>{p.e}</span>
              <img src={p.src} alt={p.cap} onError={(e) => (e.currentTarget.style.display = 'none')} />
            </div>
            <figcaption>{p.cap}</figcaption>
          </figure>
        ))}
        <p className="shint">Keep scrolling</p>
      </div>
    </section>
  )
}
