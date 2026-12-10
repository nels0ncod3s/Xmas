import { useCallback, useEffect, useRef, useState } from 'react'

// "Silent Night" (public domain), played by a synthesized music box.
// Each bar: [melody notes as [midi, eighths]], chord name.
const EIGHTH = 0.42
const hz = (n) => 440 * 2 ** ((n - 69) / 12)
const A = [[67, 1.5], [69, 0.5], [67, 1], [64, 3]]
const B = [[74, 2], [74, 1], [71, 3]]
const C = [[72, 2], [72, 1], [67, 3]]
const D = [[69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1]]
const E = [[74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1]]
const BARS = [
  [A, 'C'], [A, 'C'], [B, 'G'], [C, 'C'], [D, 'F'], [A, 'C'], [D, 'F'],
  [A, 'C'], [E, 'G'],
  [[[72, 1.5], [76, 0.5], [72, 1], [67, 3]], 'C'],
  [E, 'G'],
  [[[72, 1.5], [76, 0.5], [72, 1], [67, 1.5], [64, 1.5]], 'C'],
  [[[67, 1.5], [65, 0.5], [62, 1], [60, 3]], 'C'],
]
const CHORDS = { C: [48, [52, 55, 60]], G: [43, [50, 53, 59]], F: [41, [48, 53, 57]] }
const LOOP = BARS.length * 6 * EIGHTH + 2.5

function tone(ctx, bus, midi, when, vol, dec) {
  for (const [mult, g] of [[1, 1], [4, 0.12], [2.76, 0.06]]) {
    const o = ctx.createOscillator()
    const env = ctx.createGain()
    o.frequency.value = hz(midi) * mult
    env.gain.setValueAtTime(0, when)
    env.gain.linearRampToValueAtTime(vol * g, when + 0.005)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dec / (mult > 1 ? 1.6 : 1))
    o.connect(env).connect(bus)
    o.start(when)
    o.stop(when + dec + 0.1)
  }
}

function scheduleLoop(ctx, bus, start) {
  BARS.forEach(([melody, chord], i) => {
    const t0 = start + i * 6 * EIGHTH
    let acc = 0
    for (const [n, d] of melody) {
      tone(ctx, bus, n, t0 + acc * EIGHTH, 0.22, 2.2)
      acc += d
    }
    const [root, notes] = CHORDS[chord]
    tone(ctx, bus, root, t0, 0.13, 2.4)
    tone(ctx, bus, root, t0 + 3 * EIGHTH, 0.09, 2)
    ;[1, 2, 4, 5].forEach((k, j) =>
      tone(ctx, bus, notes[[0, 1, 2, 1][j]], t0 + k * EIGHTH, 0.07, 1.4),
    )
  })
}

export function useMusic() {
  const audio = useRef(null)
  const [on, setOn] = useState(false)
  const wanted = useRef(false)

  // Must be called from a tap: browsers block sound until the user acts.
  const start = useCallback(() => {
    if (audio.current) return
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const bus = ctx.createGain()
    const wet = ctx.createGain()
    const verb = ctx.createConvolver()
    const len = ctx.sampleRate * 2.5
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
    }
    verb.buffer = ir
    wet.gain.value = 0.6
    bus.connect(ctx.destination)
    bus.connect(verb).connect(wet).connect(ctx.destination)
    let next = ctx.currentTime + 0.3
    const tick = () => {
      while (next - ctx.currentTime < 6) {
        scheduleLoop(ctx, bus, next)
        next += LOOP
      }
    }
    tick()
    audio.current = { ctx, timer: setInterval(tick, 1000) }
    ctx.resume()
    wanted.current = true
    setOn(true)
  }, [])

  const toggle = useCallback(() => {
    const ctx = audio.current?.ctx
    if (!ctx) return start()
    wanted.current = ctx.state !== 'running'
    if (wanted.current) ctx.resume()
    else ctx.suspend()
    setOn(wanted.current)
  }, [start])

  useEffect(() => {
    const onVis = () => {
      const ctx = audio.current?.ctx
      if (!ctx) return
      if (document.hidden) ctx.suspend()
      else if (wanted.current) ctx.resume()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  return { on, start, toggle }
}
