import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

export type ThemeMode = 'alabaster' | 'theater'

const STORAGE_KEY = 'engirate_theme'

/**
 * Resolves the initial theme from a persisted storage value, falling back to
 * the OS prefers-color-scheme preference.
 */
export function resolveInitialTheme(stored: string | null, prefersDark: boolean): ThemeMode {
  if (stored === 'theater' || stored === 'alabaster') return stored
  return prefersDark ? 'theater' : 'alabaster'
}

interface ThemeContextType {
  theme: ThemeMode
  isTheater: boolean
  setTheme: (next: ThemeMode) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
      return resolveInitialTheme(stored, prefersDark)
    } catch {
      return 'alabaster'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    root.style.colorScheme = theme === 'theater' ? 'dark' : 'light'
    try {
      window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // ignore storage quota / private mode failures
    }
  }, [theme])

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'theater' ? 'alabaster' : 'theater'))
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isTheater: theme === 'theater',
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}
