import { useCallback, useEffect, useRef, useState } from 'react'

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// iOS Safari asks the user for permission before sharing motion data.
const needsPermission = () =>
  typeof DeviceOrientationEvent !== 'undefined' &&
  typeof DeviceOrientationEvent.requestPermission === 'function'

/**
 * Tracks how far the device is tilted left/right.
 *
 * `tilt.current` is a number from -1 (full left) to 1 (full right).
 * On a phone it follows the gyroscope; with a mouse it follows the cursor.
 *
 * `status` is 'prompt' (iOS, waiting for a tap), 'active', or 'denied'.
 */
export function useTilt() {
  const tilt = useRef(0)
  const [status, setStatus] = useState(needsPermission() ? 'prompt' : 'active')

  // Must be called from a tap/click handler on iOS.
  const enable = useCallback(async () => {
    try {
      const result = await DeviceOrientationEvent.requestPermission()
      setStatus(result === 'granted' ? 'active' : 'denied')
    } catch {
      setStatus('denied')
    }
  }, [])

  // Phone tilt
  useEffect(() => {
    if (status !== 'active') return

    const onOrient = (e) => {
      if (e.gamma == null || e.beta == null) return // desktops send empty events
      const angle = window.screen.orientation?.angle ?? 0
      let degrees = e.gamma // portrait: left/right tilt
      if (angle === 90) degrees = e.beta
      else if (angle === 270) degrees = -e.beta
      else if (angle === 180) degrees = -e.gamma
      tilt.current = clamp(degrees / 45, -1, 1)
    }

    window.addEventListener('deviceorientation', onOrient)
    return () => window.removeEventListener('deviceorientation', onOrient)
  }, [status])

  // Desktop fallback: cursor position acts as the tilt
  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      tilt.current = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return { tilt, status, enable }
}
