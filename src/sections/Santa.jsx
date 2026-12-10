import { useEffect, useRef } from 'react'
import { trackScroll } from '../hooks/trackScroll.js'

const PICS = [
  { cap: 'slow mornings', e: '☕', bg: '#d9a066', src: '/photos/1.jpg', pos: { left: '2%', top: '12%' }, rot: -6, d: 1.6 },
  { cap: 'snow days', e: '⛄', bg: '#8fb8de', src: '/photos/2.jpg', pos: { right: '2%', top: '24%' }, rot: 5, d: 1 },
  { cap: 'full tables', e: '🍗', bg: '#c9694f', src: '/photos/3.jpg', pos: { left: '3%', bottom: '7%' }, rot: 4, d: 0.7 },
  { cap: 'good lights', e: '✨', bg: '#6b5fb5', src: '/photos/4.jpg', pos: { right: '3%', bottom: '5%' }, rot: -5, d: 1.3 },
]
const clamp = (n) => Math.min(1, Math.max(0, n))
const ease = (o) => (o < 0.5 ? 2 * o * o : 1 - (-2 * o + 2) ** 2 / 2)

// Scroll slowly: the flap lifts, then the letter rises out of the envelope.
export default function Santa() {
  const wrap = useRef(null)
  const stage = useRef(null)

  useEffect(() => {
    const el = stage.current
    return trackScroll(wrap.current, (p) => {
      el.style.setProperty('--f', ease(clamp(p / 0.28)))
      el.style.setProperty('--l', ease(clamp((p - 0.25) / 0.45)))
      el.style.setProperty('--r', clamp((p - 0.7) / 0.25))
      el.classList.toggle('open', p > 0.12)
    })
  }, [])

  return (
    <section className="santa" id="santa" ref={wrap}>
      <div className="sstage" ref={stage}>
        <div className="env">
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
            <svg viewBox="0 0 100 68" preserveAspectRatio="none"><path d="M0 68 50 39.4 100 68" /></svg>
          </div>
          <div className="flap"><div className="fa" /><div className="fb" /></div>
        </div>
        {PICS.map((p, i) => (
          <figure key={i} className="pola" style={{ ...p.pos, '--rot': p.rot + 'deg', '--d': p.d }}>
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
