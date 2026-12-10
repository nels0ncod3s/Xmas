import { useEffect, useState } from 'react'
import Hero from './components/Hero.jsx'
import Snow from './components/Snow.jsx'
import BoardingPass from './components/BoardingPass.jsx'
import SoundToggle from './components/SoundToggle.jsx'
import Mailbox from './sections/Mailbox.jsx'
import Advent from './sections/Advent.jsx'
import TearOff from './sections/TearOff.jsx'
import WishTree from './sections/WishTree.jsx'
import Gallery from './sections/Gallery.jsx'
import Guestbook from './sections/Guestbook.jsx'
import { useTilt } from './hooks/useTilt.js'
import { useMusic } from './audio/useMusic.js'
import { useLocalState } from './hooks/useLocalState.js'
import './App.css'

export default function App() {
  const { tilt, status, enable } = useTilt()
  const music = useMusic()
  const [boarded, setBoarded] = useState(false)
  const [wishes, setWishes] = useLocalState('xmas-wishes', [])

  useEffect(() => {
    document.body.style.overflow = boarded ? '' : 'hidden'
  }, [boarded])

  const board = () => {
    music.start() // first, so it still counts as part of the tap
    if (status === 'prompt') enable()
    setBoarded(true)
  }

  return (
    <>
      <Hero tiltRef={tilt} />
      <svg className="ridge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70C300 10 600 110 900 50S1300 40 1440 80V120H0Z" fill="#0a1633" />
      </svg>
      <main>
        <Mailbox onSend={(w) => setWishes((a) => [...a, w])} />
        <Advent />
        <TearOff tiltRef={tilt} />
        <WishTree wishes={wishes} />
        <Gallery />
        <Guestbook />
      </main>
      <footer>Merry Christmas. See you next December.</footer>
      <Snow tiltRef={tilt} className="snow-global" density={9000} size={0.6} />
      {boarded ? <SoundToggle on={music.on} onToggle={music.toggle} /> : <BoardingPass onBoard={board} />}
    </>
  )
}
