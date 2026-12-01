import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { applyThemePreference, readThemePreference, type ThemePreference } from './theme'

interface ThemeContextValue {
  preference: ThemePreference
  setPreference: (pref: ThemePreference) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPref] = useState<ThemePreference>(readThemePreference)

  const setPreference = useCallback((pref: ThemePreference) => {
    applyThemePreference(pref)
    setPref(pref)
  }, [])

  return (
    <ThemeContext.Provider value={{ preference, setPreference }}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme precisa estar dentro de <ThemeProvider>')
  return ctx
}
