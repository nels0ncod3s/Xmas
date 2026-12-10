import { useEffect, useState } from 'react'

// useState that survives a page refresh. Fails quietly if storage is blocked.
export function useLocalState(key, initial) {
  const [v, setV] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* storage blocked */
    }
  }, [key, v])
  return [v, setV]
}
