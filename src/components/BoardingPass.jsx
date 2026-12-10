import { useEffect, useRef } from 'react'

// Browsers need a tap before they allow sound, and iPhones need one before
// they share tilt. A boarding pass makes that tap feel like part of the story.
export default function BoardingPass({ onBoard }) {
  const btn = useRef(null)
  useEffect(() => btn.current?.focus(), [])
  return (
    <div className="pass-wrap" role="dialog" aria-modal="true" aria-label="Boarding pass">
      <div className="pass">
        <h2>Boarding now</h2>
        <div className="route">
          <p><span>From</span>Winter</p>
          <p><span>To</span>Christmas</p>
          <p><span>Seat</span>25A</p>
        </div>
        <button ref={btn} type="button" onClick={onBoard}>Board</button>
        <small>Boarding turns on music and tilt. Tilt your phone and the snow follows.</small>
      </div>
    </div>
  )
}
