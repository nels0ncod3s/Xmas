import { useRef, useState } from 'react'
import { useLocalState } from '../hooks/useLocalState.js'

const KINDS = [
  { t: 'Snow day', c: '#2f6fdb', s: 'stamp' }, { t: 'Ho ho ho', c: '#e0a516', s: 'circle' }, { t: 'Jolly!', c: '#e8433a', s: 'burst' },
  { t: 'Made with cocoa', c: '#e0527f', s: 'pill' }, { t: 'Elf on duty', c: '#1f9d62', s: 'stamp' }, { t: 'Nice list', c: '#f28a2e', s: 'circle' },
  { t: 'Merry & bright', c: '#2f6fdb', s: 'pill' }, { t: '', c: '#fff', s: 'badge' },
]
const clamp = (n) => Math.min(95, Math.max(5, n))

function Sticker({ k, name, style, ...rest }) {
  return (
    <div className={'stk ' + k.s} style={{ '--c': k.c, ...style }} {...rest}>
      {k.s === 'badge' ? <><b>HELLO my name is</b><i>{name || 'Your name'}</i></> : k.t}
    </div>
  )
}

export default function Guestbook() {
  const [items, setItems] = useLocalState('xmas-stickers-2', [])
  const [ghost, setGhost] = useState(null)
  const [ask, setAsk] = useState(null) // { id } to edit a badge, or { ki } for a new one
  const [draft, setDraft] = useState('')
  const board = useRef(null)
  const drag = useRef(null)

  const rect = () => board.current.getBoundingClientRect()
  const inside = (x, y) => { const b = rect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom }
  const pct = (x, y) => { const b = rect(); return [clamp(((x - b.left) / b.width) * 100), clamp(((y - b.top) / b.height) * 100)] }
  const openAsk = (a, current = '') => { setAsk(a); setDraft(current) }

  // Dragging a new sticker out of the palette
  const palDown = (e, ki) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, moved: false, ki }
    setGhost({ ki, x: e.clientX, y: e.clientY })
  }
  const palMove = (e) => {
    const d = drag.current
    if (!d || d.id) return
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true
    setGhost({ ki: d.ki, x: e.clientX, y: e.clientY })
  }
  const palUp = (e) => {
    const d = drag.current
    drag.current = null
    setGhost(null)
    if (!d) return
    const badge = KINDS[d.ki].s === 'badge'
    if (d.moved && inside(e.clientX, e.clientY)) {
      const [x, y] = pct(e.clientX, e.clientY)
      const id = Date.now() + Math.random()
      setItems((a) => [...a, { id, ki: d.ki, x, y, r: Math.random() * 24 - 12, name: '' }])
      if (badge) openAsk({ id })
    } else if (!d.moved && badge) openAsk({ ki: d.ki })
  }

  // Moving stickers already on the board
  const down = (e, s) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: s.id, sx: e.clientX, sy: e.clientY, moved: false, badge: KINDS[s.ki].s === 'badge', name: s.name }
    setItems((a) => [...a.filter((o) => o.id !== s.id), s])
  }
  const move = (e) => {
    const d = drag.current
    if (!d?.id) return
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true
    if (!d.moved) return
    const [x, y] = pct(e.clientX, e.clientY)
    setItems((a) => a.map((o) => (o.id === d.id ? { ...o, x, y } : o)))
  }
  const up = (e) => {
    const d = drag.current
    drag.current = null
    if (!d?.id) return
    if (d.moved && !inside(e.clientX, e.clientY)) setItems((a) => a.filter((o) => o.id !== d.id)) // dragged off = removed
    else if (!d.moved && d.badge) openAsk({ id: d.id }, d.name)
  }

  const submit = (e) => {
    e.preventDefault()
    const name = draft.trim() || 'Friend'
    if (ask.id) setItems((a) => a.map((o) => (o.id === ask.id ? { ...o, name } : o)))
    else setItems((a) => [...a, { id: Date.now(), ki: ask.ki, x: 50, y: 50, r: -4, name }])
    setAsk(null)
  }

  return (
    <section className="sec guest" id="guestbook">
      <h2>Leave your mark</h2>
      <p className="sub">Drag a sticker onto the board. Drag it off to remove it. Tap the name badge to write your name.</p>
      <div className="pal">
        {KINDS.map((k, i) => (
          <div key={i} className="pal-btn" onPointerDown={(e) => palDown(e, i)} onPointerMove={palMove} onPointerUp={palUp} onPointerCancel={() => { drag.current = null; setGhost(null) }}>
            <Sticker k={k} />
          </div>
        ))}
      </div>
      <div className="board" ref={board}>
        {items.length === 0 && <p className="empty">Drop stickers here.</p>}
        {items.map((s) => (
          <Sticker key={s.id} k={KINDS[s.ki]} name={s.name}
            style={{ left: s.x + '%', top: s.y + '%', '--r': s.r + 'deg' }}
            onPointerDown={(e) => down(e, s)} onPointerMove={move} onPointerUp={up} />
        ))}
      </div>
      {items.length > 0 && <button type="button" className="link dark" onClick={() => setItems([])}>Clear board</button>}
      {ghost && <div className="ghost" style={{ left: ghost.x, top: ghost.y }}><Sticker k={KINDS[ghost.ki]} /></div>}
      {ask && (
        <div className="modal" role="dialog" aria-modal="true">
          <form className="ask" onSubmit={submit}>
            <label htmlFor="nm">What’s your name?</label>
            <input id="nm" autoFocus value={draft} maxLength={14} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="btn">Done</button>
          </form>
        </div>
      )}
    </section>
  )
}
