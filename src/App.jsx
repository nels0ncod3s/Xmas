import { useEffect, useState } from 'react'
import Hero from './components/Hero.jsx'
import Snow from './components/Snow.jsx'
import GiftWrap from './components/GiftWrap.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import SoundToggle from './components/SoundToggle.jsx'
import Mailbox from './sections/Mailbox.jsx'
import Advent from './sections/Advent.jsx'
import TearOff from './sections/TearOff.jsx'
import WishTree from './sections/WishTree.jsx'
import Santa from './sections/Santa.jsx'
import Footer from './components/Footer.jsx'
import Guestbook from './sections/Guestbook.jsx'
import { useTilt } from './hooks/useTilt.js'
import { useMusic } from './audio/useMusic.js'
import { useLocalState } from './hooks/useLocalState.js'
import './App.css'

export default function App() {
  const { tilt, status, enable } = useTilt()
  const music = useMusic()
  const [boarded, setBoarded] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [wishes, setWishes] = useLocalState('xmas-wishes', [])

  useEffect(() => {
    document.body.style.overflow = revealed ? '' : 'hidden'
  }, [revealed])

  const board = () => {
    try { music.start() } catch (e) { console.warn('Audio unavailable', e) } // the bow tap is the gesture browsers need for sound
    if (status === 'prompt') enable()
    setBoarded(true)
  }

  return (
    <>
      <Hero tiltRef={tilt} />
      <main>
        <Mailbox onSend={(w) => setWishes((a) => [...a, w])} />
        <Advent />
        <TearOff tiltRef={tilt} />
        <WishTree wishes={wishes} />
        <Santa />
        <Guestbook />
      </main>
      <Footer />
      <Snow tiltRef={tilt} className="snow-global" density={9000} size={0.6} />
      {boarded && <SoundToggle on={music.on} onToggle={music.toggle} />}
      {!revealed && (
        <ErrorBoundary onError={() => setRevealed(true)}>
          <GiftWrap onUntie={board} onRevealed={() => setRevealed(true)} />
        </ErrorBoundary>
      )}
    </>
  )
}
