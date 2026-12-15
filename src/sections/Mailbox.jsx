import { lazy, Suspense, useState } from 'react'
import ErrorBoundary from '../components/ErrorBoundary.jsx'

// three.js is big, so it only loads when this section is needed.
const InteractiveMailbox = lazy(() => import('../components/InteractiveMailbox.jsx'))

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
      <ErrorBoundary fallback={<p className="sub">The 3D mailbox couldn’t load on this device, but you can still send your wish.</p>}>
        <Suspense fallback={<div className="mbx3d" />}>
          <InteractiveMailbox sent={sent} />
        </Suspense>
      </ErrorBoundary>
      <form onSubmit={submit}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={70} rows={2} placeholder="I wish for…" aria-label="Your wish" />
        <button type="submit" className="btn" disabled={!text.trim() || sent}>Send wish</button>
      </form>
      <p className="note-msg" aria-live="polite">{sent ? 'Your wish is on its way.' : ' '}</p>
    </section>
  )
}
