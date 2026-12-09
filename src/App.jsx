import Snow from './components/Snow.jsx'
import Hills from './components/Hills.jsx'
import { useTilt } from './hooks/useTilt.js'
import './App.css'

export default function App() {
  const { tilt, status, enable } = useTilt()

  return (
    <main className="hero">
      <Hills />
      <Snow tiltRef={tilt} />

      <h1 className="title">
        <span>Merry</span> <span>Christmas</span>
      </h1>

      {status === 'prompt' && (
        <button type="button" className="tilt-button" onClick={enable}>
          Tap to enable tilt
        </button>
      )}
    </main>
  )
}
