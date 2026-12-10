import { useRef } from 'react'
import { useLocalState } from '../hooks/useLocalState.js'

const KINDS = [
  { t: 'Snow day', c: '#2f6fdb', s: 'stamp' }, { t: 'Ho ho ho', c: '#e0a516', s: 'circle' }, { t: 'Jolly!', c: '#e8433a', s: 'burst' },
  { t: 'Made with cocoa', c: '#e0527f', s: 'pill' }, { t: 'Elf on duty', c: '#1f9d62', s: 'stamp' }, { t: 'Nice list', c: '#f28a2e', s: 'circle' },
  { t: 'Merry & bright', c: '#2f6fdb', s: 'pill' }, { t: '', c: '#fff', s: 'badge' },
]
const clamp = (n) => Math.min(95, Math.max(5, n))

function Sticker({ k, name, ...rest }) {
  return (
    <div className={'stk ' + k.s} style={{ '--c': k.c, ...rest.style }} {...rest}>
      {k.s === 'badge' ? <><b>HELLO my name is</b><i>{name || 'Friend'}</i></> : k.t}
    </div>
  )
}

export default function Guestbook() {
  const [items, setItems] = useLocalState('xmas-stickers', [])
  const [name, setName] = useLocalState('xmas-name', '')
  const board = useRef(null)
  const drag = useRef(null)

  const add = (ki) => setItems((a) => [...a, { id: Date.now() + Math.random(), ki, x: 25 + Math.random() * 50, y: 25 + Math.random() * 50, r: Math.random() * 24 - 12 }])
  const down = (e, id) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = id
    setItems((a) => [...a.filter((s) => s.id !== id), a.find((s) => s.id === id)]) // bring to front
  }
  const move = (e) => {
    if (drag.current == null) return
    const b = board.current.getBoundingClientRect()
    const x = clamp(((e.clientX - b.left) / b.width) * 100)
    const y = clamp(((e.clientY - b.top) / b.height) * 100)
    setItems((a) => a.map((s) => (s.id === drag.current ? { ...s, x, y } : s)))
  }

  return (
    <section className="sec guest" id="guestbook">
      <h2>Leave your mark</h2>
      <p className="sub">Tap a sticker to add it. Drag to place it.</p>
      <input className="nameinput" value={name} maxLength={14} onChange={(e) => setName(e.target.value)} placeholder="Your name (for the badge)" aria-label="Your name" />
      <div className="pal">
        {KINDS.map((k, i) => (
          <button key={i} type="button" className="pal-btn" onClick={() => add(i)} aria-label={'Add sticker ' + (k.t || 'name badge')}>
            <Sticker k={k} name={name} />
          </button>
        ))}
      </div>
      <div className="board" ref={board}>
        {items.length === 0 && <p className="empty">Your board is empty. Add a sticker.</p>}
        {items.map((s) => (
          <Sticker key={s.id} k={KINDS[s.ki]} name={name}
            style={{ left: s.x + '%', top: s.y + '%', '--r': s.r + 'deg' }}
            onPointerDown={(e) => down(e, s.id)} onPointerMove={move} onPointerUp={() => (drag.current = null)} />
        ))}
      </div>
      {items.length > 0 && <button type="button" className="link dark" onClick={() => setItems([])}>Clear board</button>}
    </section>
  )
}
