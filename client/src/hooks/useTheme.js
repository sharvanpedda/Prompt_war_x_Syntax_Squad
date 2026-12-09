import { useState, useEffect } from 'react'

export function useTheme() {
  const [theme, setTheme] = useState('light')

  // Check for saved theme or system preference
  const savedTheme = localStorage.getItem('theme')
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches

  useEffect(() => {
    const stored = savedTheme || (systemTheme ? 'dark' : 'light')
    setTheme(stored)
    document.documentElement.dataset.theme = stored
  }, [])

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.dataset.theme = newTheme
  }

  const isDark = theme === 'dark'

  return { theme, isDark, toggleTheme, setTheme }
}