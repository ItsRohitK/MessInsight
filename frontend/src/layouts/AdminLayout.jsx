import { NavLink, Outlet } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useAuthStore } from '../stores/authStore'
import { ThemeToggle } from '../components/ThemeToggle'
import { Button } from '../components/ui/Button'
import toast from 'react-hot-toast'
import { cn } from '../utils/cn'

const adminLinks = [
  { to: ROUTES.admin, label: 'Overview', end: true },
  { to: ROUTES.adminUsers, label: 'Users' },
  { to: ROUTES.adminFeedbacks, label: 'Feedbacks' },
  { to: ROUTES.adminSelections, label: 'Selections' },
  { to: ROUTES.adminMessUsers, label: 'Mess users' },
  { to: ROUTES.adminMessFeedback, label: 'Mess feedback' },
  { to: ROUTES.adminMess, label: 'Mess ops' },
  { to: ROUTES.app, label: '← Student app' },
]

const linkClass = ({ isActive }) =>
  cn(
    'rounded-xl px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-indigo-600 text-white shadow-sm'
      : 'text-slate-600 hover:bg-surface-100 dark:text-slate-400 dark:hover:bg-surface-800'
  )

export function AdminLayout() {
  const logout = useAuthStore((s) => s.logout)

  async function handleLogout() {
    await toast.promise(logout(), {
      loading: 'Signing out…',
      success: 'Signed out',
      error: 'Could not sign out',
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-950">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-8">
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col rounded-2xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-800 dark:bg-surface-900 md:flex">
          <p className="mb-4 px-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
            Admin
          </p>
          <nav className="flex flex-1 flex-col gap-1">
            {adminLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-surface-200 pt-4 dark:border-surface-800">
            <ThemeToggle />
            <Button variant="outline" size="sm" type="button" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <p className="font-display font-semibold">Admin</p>
            <div className="flex gap-2">
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Out
              </Button>
            </div>
          </div>
          <nav className="mb-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
            {adminLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium',
                    isActive
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-surface-200 bg-white dark:border-surface-800 dark:bg-surface-900'
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
