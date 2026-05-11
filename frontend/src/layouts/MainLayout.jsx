import { NavLink, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ROUTES } from '../constants'
import { useAuthStore } from '../stores/authStore'
import { ThemeToggle } from '../components/ThemeToggle'
import { Button } from '../components/ui/Button'
import toast from 'react-hot-toast'
import { cn } from '../utils/cn'

const studentLinks = [
  { to: ROUTES.app, label: 'Overview', end: true },
  { to: ROUTES.mess, label: 'Messes' },
  { to: ROUTES.preferences, label: 'Preferences' },
  { to: ROUTES.currentMess, label: 'My mess' },
  { to: ROUTES.rankings, label: 'Rankings' },
  { to: ROUTES.feedback, label: 'Feedback' },
  { to: ROUTES.lateRegistration, label: 'Late registration' },
  { to: ROUTES.profile, label: 'Profile' },
]


const linkClass = ({ isActive }) =>
  cn(
    'rounded-xl px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-brand-600 text-white shadow-sm'
      : 'text-slate-600 hover:bg-surface-100 dark:text-slate-400 dark:hover:bg-surface-800'
  )

export function MainLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  
  async function handleLogout() {
    await toast.promise(logout(), {
      loading: 'Signing out…',
      success: 'Signed out',
      error: 'Could not sign out',
    })
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-8">
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-64 shrink-0 flex-col rounded-2xl border border-surface-200 bg-white/90 p-4 shadow-sm dark:border-surface-800 dark:bg-surface-900/90 lg:flex">
          <div className="mb-6 px-2">
            <div className="flex items-center justify-between gap-3">

              <p
                className="
      truncate
      font-display
      text-base font-semibold
      text-slate-900
      dark:text-white
      sm:text-lg
    "
              >
                MessInsight
              </p>
              <NavLink to={studentLinks[7].to} end={studentLinks[7].end}>
                {
                  user && (
                    user.profileImage ? (

                      <img
                        src={user.profileImage}
                        alt="Profile"
                        className="
            h-8 w-8
            flex-shrink-0
            rounded-full
            object-cover
            border-2 border-white
            sm:h-10 sm:w-10
          "
                      />

                    ) : (

                      <div
                        className="
            flex h-8 w-8
            flex-shrink-0
            items-center
            justify-center
            rounded-full
            bg-brand-600
            text-sm font-semibold
            text-white
            sm:h-10 sm:w-10
          "
                      >
                        {user.name[0]}
                      </div>

                    )
                  )
                }
              </NavLink>
            </div>
            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.name}
            </p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
            {studentLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            {user?.role === 'admin' ? (
              <NavLink to={ROUTES.admin} className={linkClass}>
                Admin console
              </NavLink>
            ) : null}
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-surface-200 pt-4 dark:border-surface-800">
            <ThemeToggle />
            <Button variant="outline" size="sm" type="button" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:hidden">
            <div>
              <p className="font-display text-lg font-semibold">MessInsight</p>
              <p className="text-xs text-slate-500">{user?.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <NavLink to={studentLinks[7].to} end={studentLinks[7].end}>
                {
                  user && (
                    user.profileImage ? (

                      <img
                        src={user.profileImage}
                        alt="Profile"
                        className="
            h-8 w-8
            flex-shrink-0
            rounded-full
            object-cover
            border-2 border-white
            sm:h-8 sm:w-8
          "
                      />

                    ) : (

                      <div
                        className="
            flex h-8 w-8
            flex-shrink-0
            items-center
            justify-center
            rounded-full
            bg-brand-600
            text-sm font-semibold
            text-white
            sm:h-8 sm:w-8
          "
                      >
                        {user.name[0]}
                      </div>

                    )
                  )
                }
              </NavLink>
              <ThemeToggle />
              <Button variant="outline" size="sm" type="button" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          </header>
          <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {studentLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium',
                    isActive
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-surface-200 bg-white dark:border-surface-800 dark:bg-surface-900'
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            {user?.role === 'admin' ? (
              <NavLink
                to={ROUTES.admin}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium',
                    isActive
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-surface-200 bg-white dark:border-surface-800 dark:bg-surface-900'
                  )
                }
              >
                Admin
              </NavLink>
            ) : null}
          </nav>
          <motion.div layout className="space-y-6">
            <Outlet />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
