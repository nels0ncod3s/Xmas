import { useEffect, useState } from 'react'

const STRANGERS = [
  ['That my mum’s scan comes back clear.', 'Amara', 'Lagos'], ['A dog. Finally.', 'Theo', 'Leeds'],
  ['To see my brother again this year.', 'Mei', 'Singapore'], ['One quiet Christmas morning.', 'Jon', 'Oslo'],
  ['Courage to start over.', 'Priya', 'Pune'], ['Snow, just once.', 'Kofi', 'Accra'],
  ['Everyone home for dinner.', 'Lucía', 'Sevilla'], ['A job before January.', 'Dan', 'Ohio'],
  ['My grandpa’s recipe, remembered.', 'Inês', 'Porto'], ['To finish my book.', 'Sam', 'Toronto'],
  ['A hug from my daughter.', 'Rosa', 'Manila'], ['Peace, anywhere it’s missing.', 'Yusuf', 'Cairo'],
  ['More time than money this year.', 'Hana', 'Osaka'], ['That the new baby sleeps.', 'Chloé', 'Lyon'],
  ['To be brave at the doctor’s.', 'Max, age 7', 'Berlin'], ['A reason to dance again.', 'Tomáš', 'Prague'],
  ['Warm socks for everyone.', 'Eli', 'Vancouver'], ['To say sorry first.', 'Nia', 'Nairobi'],
  ['My team wins one game.', 'Gus', 'Pittsburgh'], ['Enough.', 'Ada', 'Dublin'], ['That someone reads this.', 'Anon', 'Somewhere'],
]
const PINS = ['#ff4d4d', '#ffd166', '#3ddc84', '#4da3ff', '#ff8fd0']
const ROWS = [1, 2, 3, 4, 5, 6]

export default function WishTree({ wishes }) {
  const [open, setOpen] = useState(null)
  const mine = wishes.slice(-6).reverse().map((t) => ({ t, n: 'You', c: 'just now', mine: true }))
  const notes = [...mine, ...STRANGERS.map(([t, n, c]) => ({ t, n, c }))].slice(0, 21)

  useEffect(() => {
    if (!open) return
    const esc = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <section className="sec" id="tree">
      <h2>The wish tree</h2>
      <p className="sub">Wishes from strangers all around the world. Tap one to read it.</p>
      <div className="tree">
        <svg className="star" viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="m12 2 2.9 6.9 7.1.6-5.4 4.7 1.6 7.1L12 17.6 5.8 21.3l1.6-7.1L2 9.5l7.1-.6z" fill="#ffd166" /></svg>
        <div className="pine" aria-hidden="true"><i /><i /><i /><b /></div>
        {ROWS.map((n) => {
          const base = (n * (n - 1)) / 2
          return (
            <div className="row" key={n}>
              {Array.from({ length: n }, (_, j) => {
                const i = base + j
                const note = notes[i]
                return (
                  <button key={i} type="button" onClick={() => setOpen(note)} className={'note' + (note.mine ? ' mine' : '')}
                    style={{ '--r': ((i * 37) % 13) - 6 + 'deg', '--pin': PINS[i % 5], '--d': (i % 4) * 0.4 + 's', '--k': (i % 3) + 1 }}>
                    <span>{note.t}</span>
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      {open && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className={'bigcard' + (open.mine ? ' mine' : '')} onClick={(e) => e.stopPropagation()}>
            <p>{open.t}</p>
            <span>{open.n}, {open.c}</span>
            <button type="button" className="link" onClick={() => setOpen(null)}>Close</button>
          </div>
        </div>
      )}
    </section>
  )
}
