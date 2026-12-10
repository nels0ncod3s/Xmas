// Drop your own photos in public/photos/ and set `src` below.
const PICS = [
  { cap: 'slow mornings', e: '☕', bg: '#d9a066', src: '/photos/1.jpg' },
  { cap: 'snow days', e: '⛄', bg: '#8fb8de', src: '/photos/2.jpg' },
  { cap: 'full tables', e: '🍗', bg: '#c9694f', src: '/photos/3.jpg' },
  { cap: 'good lights', e: '✨', bg: '#6b5fb5', src: '/photos/4.jpg' },
]

export default function Gallery() {
  return (
    <section className="sec plaid" id="santa">
      <div className="letter">
        <h2>Dear Santa,</h2>
        <p>This year I’d like more of these. Nothing wrapped, nothing big.</p>
        <p className="sign">xoxo</p>
      </div>
      <div className="polas">
        {PICS.map((p, i) => (
          <figure key={i} className="pola" style={{ '--rot': (i % 2 ? 4 : -5) + 'deg', '--d': 0.6 + i * 0.5 }}>
            <div className="photo" style={{ background: p.bg }}>
              <span>{p.e}</span>
              <img src={p.src} alt={p.cap} onError={(e) => (e.currentTarget.style.display = 'none')} />
            </div>
            <figcaption>{p.cap}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
