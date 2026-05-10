import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppRoutes } from './routes/AppRoutes'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'

function ThemeSync() {
  const theme = useThemeStore((s) => s.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return null
}

function AuthBootstrap() {
  const init = useAuthStore((s) => s.init)

  useEffect(() => {
    init()
  }, [init])

  return null
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeSync />
        <AuthBootstrap />
        <Toaster
          toastOptions={{
            className:
              '!rounded-xl !bg-white !text-slate-900 dark:!bg-surface-900 dark:!text-slate-100 !shadow-lg',
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
