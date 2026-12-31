import React, { useEffect, useState } from 'react'

const root = document.documentElement

// Light bulb in the navigation bar: on (filled) in light mode, off (outline) in dark mode.
// index.html sets the starting theme from the saved choice or the visitor's device.
const ThemeBulb = () => {
  const [theme, setTheme] = useState(() => root.getAttribute('data-theme') || 'light')

  // Until the visitor chooses, keep following their device if its setting changes.
  useEffect(() => {
    const device = window.matchMedia('(prefers-color-scheme: dark)')
    const followDevice = () => {
      if (localStorage.getItem('theme')) return
      const next = device.matches ? 'dark' : 'light'
      root.setAttribute('data-theme', next)
      setTheme(next)
    }
    device.addEventListener('change', followDevice)
    return () => device.removeEventListener('change', followDevice)
  }, [])

  const next = theme === 'dark' ? 'light' : 'dark'

  const switchTheme = () => {
    root.setAttribute('data-theme', next)
    localStorage.setItem('theme', next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="theme-bulb"
      onClick={switchTheme}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          className="theme-bulb__glass"
          d="M9 17c0-1.6-.7-2.6-1.6-3.6a6.2 6.2 0 1 1 9.2 0C15.7 14.4 15 15.4 15 17z"
        />
        <path d="M9.5 20h5" />
      </svg>
    </button>
  )
}

export default ThemeBulb
