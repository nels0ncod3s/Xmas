import { useEffect, useState } from 'react'
import Hero from './components/Hero.jsx'
import Snow from './components/Snow.jsx'
import BoardingPass from './components/BoardingPass.jsx'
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
      {boarded ? <SoundToggle on={music.on} onToggle={music.toggle} /> : <BoardingPass onBoard={board} />}
    </>
  )
}
