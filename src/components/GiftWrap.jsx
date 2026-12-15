import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import GiftRibbon from './GiftRibbon.jsx'
import ScratchRevealCanvas from './ScratchRevealCanvas.jsx'
import './GiftWrap.css'

// "Scratch to unwrap" cue: a soft finger and trail. Fades out once you start.
function Hint({ show }) {
  const root = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(root.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: 0.15 })
      gsap.set('.finger', { x: 12, y: 60 })
      gsap.timeline({ repeat: -1, repeatDelay: 0.5 })
        .fromTo('.trail', { strokeDashoffset: 160 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' }, 0)
        .fromTo('.finger', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0)
        .to('.finger', { keyframes: { x: [40, 68, 96, 124], y: [24, 44, 30, 26] }, duration: 1.6, ease: 'none' }, 0)
        .to('.finger', { opacity: 0, duration: 0.3 }, 1.3)
    }, root)
    return () => ctx.revert()
  }, [])
  useEffect(() => { if (!show) gsap.to(root.current, { opacity: 0, duration: 0.35, overwrite: true }) }, [show])

  return (
    <div className="scratch-hint" ref={root} aria-hidden="true">
      <svg viewBox="0 0 140 80" width="140" height="80">
        <path className="trail" d="M12 60 Q40 6 68 44 T124 26" />
        <circle className="finger" r="14" cx="0" cy="0" />
      </svg>
      <p>Scratch to unwrap</p>
    </div>
  )
}

// Gift wrap over the hero: untie the bow, then scratch the paper away.
export default function GiftWrap({ onUntie, onRevealed }) {
  const [phase, setPhase] = useState('tied') // tied -> hint -> scratching
  const [skip, setSkip] = useState(false)
  const start = useCallback(() => setPhase('scratching'), [])

  return (
    <div className="giftwrap" role="dialog" aria-label="Gift wrapping. Untie the bow, then scratch to unwrap.">
      <ScratchRevealCanvas active={phase !== 'tied'} skip={skip} onStart={start} onRevealed={onRevealed} />
      {phase === 'tied' && <GiftRibbon onUntie={onUntie} onCleared={() => setPhase('hint')} />}
      {phase !== 'tied' && <Hint show={phase === 'hint'} />}
      {phase !== 'tied' && <button type="button" className="skip" onClick={() => setSkip(true)}>Skip</button>}
    </div>
  )
}
