'use client'
import { useEffect, useState } from 'react'

function readStored(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw != null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

// React state that survives a refresh — and the tab being closed and
// reopened — via localStorage, keyed by `key`. Falls back to plain
// in-memory state if storage is unavailable (private browsing, SSR).
// ponytail: localStorage, not a real DB — this is a single-browser
// prototype with no accounts to sync across devices. Swap for a real
// backend if/when state needs to be shared across users or devices.
export function usePersistedState(key, initialValue) {
  const [state, setState] = useState(initialValue)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setState(readStored(key, initialValue))
    setHydrated(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }, [hydrated, key, state])

  return [state, setState]
}
