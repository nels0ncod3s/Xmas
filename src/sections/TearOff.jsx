import { useState } from 'react'

const TABS = [
  'You did enough this year.', 'Rest counts as progress.', 'Someone is glad you exist.', 'Next year has room for you.',
  'Eat the second cookie.', 'You’re allowed to start slowly.', 'You’re exactly on time.',
]

export default function TearOff({ tiltRef }) {
  const [taken, setTaken] = useState([])
  const [fall, setFall] = useState({})

  const tear = (i) => {
    if (taken.includes(i)) return
    const t = tiltRef.current ?? 0 // strips fall the way your phone leans
    setFall((f) => ({ ...f, [i]: { '--dx': t * 160 + 'px', '--r': t * 50 + (i % 2 ? 12 : -12) + 'deg' } }))
    setTaken((a) => [...a, i])
  }

  return (
    <section className="sec tear" id="tear">
      <div className="flyer">
        <p>Holiday guide</p>
        <h2>Take what you need</h2>
        <div className="tabs">
          {TABS.map((t, i) => (
            <button key={i} type="button" style={fall[i]} className={'tab' + (taken.includes(i) ? ' torn' : '')}
              onClick={() => tear(i)} tabIndex={taken.includes(i) ? -1 : 0} aria-hidden={taken.includes(i)}>
              <span>{t}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="pocket" aria-live="polite">
        {taken.map((i) => <p key={i}>{TABS[i]}</p>)}
        {taken.length > 0 && <button type="button" className="link" onClick={() => { setTaken([]); setFall({}) }}>Tape them back</button>}
      </div>
    </section>
  )
}
