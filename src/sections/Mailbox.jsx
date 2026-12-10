import { useState } from 'react'

export default function Mailbox({ onSend }) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim() || sent) return
    onSend(text.trim())
    setSent(true)
    setTimeout(() => { setSent(false); setText('') }, 4500)
  }

  return (
    <section className="sec" id="mailbox">
      <h2>Post a wish</h2>
      <p className="sub">Write it down and drop it in. It gets pinned to the wish tree.</p>
      <div className={'mailbox' + (sent ? ' sent' : '')}>
        <svg viewBox="0 0 240 190" aria-hidden="true">
          <rect x="112" y="120" width="16" height="70" fill="#9aa7b5" />
          <path d="M30 120V80a50 50 0 0 1 50-50h90a40 40 0 0 1 40 40v50z" fill="#d62d2d" />
          <ellipse cx="38" cy="95" rx="14" ry="26" fill="#5a0b0b" />
          <rect x="30" y="112" width="180" height="12" rx="6" fill="#b01f1f" />
          <g className="flag" style={{ transformOrigin: '200px 100px' }}>
            <rect x="196" y="30" width="7" height="70" fill="#b01f1f" />
            <rect x="170" y="30" width="30" height="20" rx="3" fill="#f2b632" />
          </g>
        </svg>
        <div className="envelope" />
      </div>
      <form onSubmit={submit}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={70} rows={2} placeholder="I wish for…" aria-label="Your wish" />
        <button type="submit" className="btn" disabled={!text.trim() || sent}>Send wish</button>
      </form>
      <p className="note-msg" aria-live="polite">{sent ? <>Delivered. <a href="#tree">See it on the tree</a></> : ' '}</p>
    </section>
  )
}
