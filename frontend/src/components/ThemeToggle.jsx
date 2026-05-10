import { motion } from 'framer-motion'
import { useThemeStore } from '../stores/themeStore'
import { Button } from './ui/Button'

export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme)
  const toggle = useThemeStore((s) => s.toggle)

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="rounded-full px-3"
      onClick={toggle}
      aria-label="Toggle dark mode"
    >
      <motion.span
        key={theme}
        initial={{ rotate: -20, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="text-base"
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </motion.span>
    </Button>
  )
}
