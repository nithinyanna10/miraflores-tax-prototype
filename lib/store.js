'use client'
import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react'

const AppContext = createContext(null)

const IDENTITIES = {
  preparer: {
    key: 'preparer',
    name: 'Sofia Lindqvist',
    title: 'Senior Preparer',
    initials: 'SL',
    firm: 'MiraFlores Tax & Advisory',
  },
  client: {
    key: 'client',
    name: 'Dana Whitfield',
    title: 'Individual Client · 2025 Return',
    initials: 'DW',
    firm: null,
  },
  newclient: {
    key: 'newclient',
    name: 'Priya Nathan',
    title: 'Individual Client · First login',
    initials: 'PN',
    firm: null,
  },
  dual: {
    key: 'dual',
    name: 'Sofia Lindqvist',
    title: 'Senior Preparer · Personal return',
    initials: 'SL',
    firm: 'MiraFlores Tax & Advisory',
  },
}

const SESSION_KEY = 'mf_role'

export function AppProvider({ children }) {
  // No session until we've checked sessionStorage (avoids defaulting to
  // 'preparer' on every reload and briefly showing the wrong account).
  const [role, setRoleState] = useState(null)
  const [hydrated, setHydrated] = useState(false)
  const [lastPath, setLastPath] = useState('/dashboard')

  useEffect(() => {
    let stored = null
    try {
      stored = sessionStorage.getItem(SESSION_KEY)
    } catch {}
    setRoleState(stored && IDENTITIES[stored] ? stored : null)
    setHydrated(true)
  }, [])

  const setRole = useCallback((key) => {
    setRoleState(key)
    try {
      sessionStorage.setItem(SESSION_KEY, key)
    } catch {}
  }, [])

  const logout = useCallback(() => {
    setRoleState(null)
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {}
  }, [])

  const [positionByReturn, setPositionByReturn] = useState({})
  const setPosition = useCallback((returnId, fieldId, tab) => {
    setPositionByReturn((prev) => ({ ...prev, [returnId]: { fieldId, tab } }))
  }, [])

  const [docFilters, setDocFilters] = useState({ query: '', category: 'All', status: 'All', clientId: 'All' })

  const [toast, setToastState] = useState(null)
  const toastTimer = useRef(null)
  const showToast = useCallback((message) => {
    setToastState(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastState(null), 2600)
  }, [])

  const value = {
    role,
    setRole,
    logout,
    hydrated,
    // Safe fallback so any accidental pre-hydration read never crashes a
    // page — the AppShell guard is what actually keeps unauthenticated
    // content off the screen, this is just a non-null default.
    identity: IDENTITIES[role] || IDENTITIES.preparer,
    identities: IDENTITIES,
    lastPath,
    setLastPath,
    positionByReturn,
    setPosition,
    docFilters,
    setDocFilters,
    toast,
    showToast,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
