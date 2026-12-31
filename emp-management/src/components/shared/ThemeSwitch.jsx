import React, { useState } from 'react'

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

// index.html sets the starting theme; this changes it and remembers the choice on this device.
const ThemeSwitch = () => {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)

  const changeTheme = (value) => {
    document.documentElement.setAttribute('data-theme', value)
    localStorage.setItem('theme', value)
    setTheme(value)
  }

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {THEMES.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={theme === item.value}
          onClick={() => changeTheme(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export default ThemeSwitch
