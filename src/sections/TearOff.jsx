import { useState } from 'react'
import { useLocalState } from '../hooks/useLocalState.js'

const TABS = [
  'You did enough this year.', 'Rest counts as progress.', 'Someone is glad you exist.', 'Next year has room for you.',
  'Eat the second cookie.', 'You’re allowed to start slowly.', 'You’re exactly on time.',
]

// Ragged left and right edges, different every tear.
const jag = () => {
  const L = [], R = []
  for (let k = 0; k <= 12; k++) {
    const y = (k / 12) * 100
    L.push(`${Math.random() * 7}% ${y}%`)
    R.push(`${93 + Math.random() * 7}% ${100 - y}%`)
  }
  return `polygon(${L.join(',')},${R.join(',')})`
}

export default function TearOff({ tiltRef }) {
  const [torn, setTorn] = useLocalState('xmas-torn', []) // once taken, gone for good
  const [fall, setFall] = useState({})

  const tear = (i, e) => {
    if (torn.includes(i)) return
    const r = e.currentTarget.getBoundingClientRect()
    const oy = e.detail === 0 ? 50 : Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
    const t = tiltRef.current ?? 0
    const side = i % 2 ? 1 : -1
    setFall((f) => ({ ...f, [i]: { '--oy': oy + '%', '--dx': t * 160 + side * 30 + 'px', '--r': t * 40 + side * 14 + 'deg', '--jag': jag() } }))
    setTorn((a) => [...a, i])
  }

  return (
    <section className="sec tear" id="tear">
      <div className="flyer">
        <div className="flyer-top">
          <p>Holiday guide</p>
          <h2>Take what you need</h2>
        </div>
        <div className="tabs">
          {TABS.map((t, i) => {
            const gone = torn.includes(i)
            return (
              <div key={i} className={'slot' + (gone ? ' gone' : '')}>
                {(!gone || fall[i]) && (
                  <button type="button" style={fall[i]} className={'tab' + (gone ? ' torn' : '')} onClick={(e) => tear(i, e)} aria-label={'Tear off: ' + t}>
                    <span>{t}</span>
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="pocket" aria-live="polite">
        {torn.map((i) => <p key={i}>{TABS[i]}</p>)}
        {torn.length === TABS.length && <small>That’s all of them. Hope you kept yours.</small>}
      </div>
    </section>
  )
}
