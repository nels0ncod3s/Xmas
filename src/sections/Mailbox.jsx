import { useState } from 'react'

export default function Mailbox({ onSend }) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim() || sent) return
    onSend(text.trim())
    setSent(true)
    setTimeout(() => { setSent(false); setText('') }, 4600)
  }

  return (
    <section className="sec" id="mailbox">
      <h2>Post a wish</h2>
      <p className="sub">Write it down and drop it in.</p>
      <div className={'mbx' + (sent ? ' sent' : '')} aria-hidden="true">
        <div className="mbx-flag"><i /></div>
        <div className="mbx-post" />
        <div className="mbx-body">
          <div className="mbx-in" />
          <div className="mbx-door"><span className="knob" /></div>
          <div className="mbx-snow" />
        </div>
        <div className="mbx-card"><u /><u /><u /><s /></div>
        {[0, 60, 120, 180, 240, 300].map((a) => <b key={a} className="spark" style={{ '--a': a + 'deg' }} />)}
      </div>
      <form onSubmit={submit}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={70} rows={2} placeholder="I wish for…" aria-label="Your wish" />
        <button type="submit" className="btn" disabled={!text.trim() || sent}>Send wish</button>
      </form>
      <p className="note-msg" aria-live="polite">{sent ? 'Your wish is on its way.' : ' '}</p>
    </section>
  )
}
