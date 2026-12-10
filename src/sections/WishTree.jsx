import { useState } from 'react'

const SEEDS = [
  ['Carols', 'Sung slightly off-key, loudly.'], ['Cocoa', 'Marshmallows first, then cocoa.'], ['Lights', 'Left on until January.'],
  ['Wrapping', 'Corners never match.'], ['Snow', 'Quiet in a way nothing else is.'], ['Cookies', 'Eaten before they cool.'],
  ['Letters', 'Written in pen, sent late.'], ['Home', 'Wherever the door is open.'], ['Family', 'Loud in the best way.'], ['Stars', 'Count them on the walk back.'],
]
const PINS = ['#ff4d4d', '#ffd166', '#3ddc84', '#4da3ff', '#ff8fd0']
const ROWS = [1, 2, 3, 4, 5]

export default function WishTree({ wishes }) {
  const [sel, setSel] = useState(null)
  const notes = [...SEEDS.map(([a, b]) => ({ a, b })), ...wishes.slice(-5).map((w) => ({ a: w, b: 'A wish from a visitor.', mine: true }))]

  return (
    <section className="sec" id="tree">
      <h2>The wish tree</h2>
      <p className="sub">Tap a note to read it. The bottom row is for your wishes.</p>
      <svg className="star" viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d="m12 2 2.9 6.9 7.1.6-5.4 4.7 1.6 7.1L12 17.6 5.8 21.3l1.6-7.1L2 9.5l7.1-.6z" fill="#ffd166" /></svg>
      <div className="tree">
        {ROWS.map((n) => {
          const base = (n * (n - 1)) / 2
          return (
          <div className="row" key={n}>
            {Array.from({ length: n }, (_, j) => {
              const i = base + j
              const note = notes[i]
              const style = { '--r': ((i * 37) % 13) - 6 + 'deg', '--pin': PINS[i % 5], '--d': (i % 4) * 0.4 + 's' }
              return note ? (
                <button key={i} type="button" style={style} className={'note' + (note.mine ? ' mine' : '') + (sel === i ? ' on' : '')} onClick={() => setSel(i)}>{note.a}</button>
              ) : (
                <a key={i} href="#mailbox" style={style} className="note blank" aria-label="Add your wish">+</a>
              )
            })}
          </div>
          )
        })}
      </div>
      <p className="gift" key={sel} aria-live="polite">{sel != null && notes[sel] ? <><b>{notes[sel].a}</b>{notes[sel].b}</> : ' '}</p>
    </section>
  )
}
