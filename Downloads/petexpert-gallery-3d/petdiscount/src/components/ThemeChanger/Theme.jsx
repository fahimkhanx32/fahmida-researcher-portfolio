import { createContext, useContext, useEffect, useState } from 'react'
import { LuMoon, LuSun } from 'react-icons/lu'

const STORAGE_KEY = 'petexpert_theme'
const ThemeContext = createContext(null)

const systemPrefersDark = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches

// First visit: follow device setting.
// Later visits: use the visitor's saved preference.
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    /* storage unavailable – fall back to device setting */
  }

  return systemPrefersDark() ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  // Apply or remove dark class on HTML
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Follow system preference until visitor manually chooses a theme
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const onChange = (event) => {
      let saved = null

      try {
        saved = localStorage.getItem(STORAGE_KEY)
      } catch {
        /* ignore */
      }

      if (!saved) {
        setTheme(event.matches ? 'dark' : 'light')
      }
    }

    media.addEventListener('change', onChange)

    return () => media.removeEventListener('change', onChange)
  }, [])

  const chooseTheme = (next) => {
    setTheme(next)

    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, chooseTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)

/* Single Icon Theme Toggle */
export function ThemeToggle({ className = '' }) {
  const { theme, chooseTheme } = useTheme()

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={() => chooseTheme(isDark ? 'light' : 'dark')}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-all duration-200 hover:bg-sage hover:text-gold-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-ink dark:border-white/20 dark:bg-night-card dark:text-white dark:hover:bg-white/10 ${className}`}
    >
      {isDark ? (
        <LuMoon size={21} className="motion-safe:animate-check-pop" aria-hidden="true" />
      ) : (
        <LuSun size={21} className="motion-safe:animate-check-pop" aria-hidden="true" />
      )}
    </button>
  )
}
