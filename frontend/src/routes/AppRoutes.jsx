import { Routes, Route, Navigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { ProtectedRoute } from './ProtectedRoute'
import { AdminRoute } from './AdminRoute'
import { MainLayout } from '../layouts/MainLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { ProfilePage } from '../pages/ProfilePage'
import { MessBrowsePage } from '../pages/MessBrowsePage'
import { PreferencesPage } from '../pages/PreferencesPage'
import { CurrentMessPage } from '../pages/CurrentMessPage'
import { RankingsPage } from '../pages/RankingsPage'
import { FeedbackPage } from '../pages/FeedbackPage'
import { LateRegistrationPage } from '../pages/LateRegistrationPage'
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { AdminFeedbacksPage } from '../pages/admin/AdminFeedbacksPage'
import { AdminSelectionsPage } from '../pages/admin/AdminSelectionsPage'
import { AdminMessUsersPage } from '../pages/admin/AdminMessUsersPage'
import { AdminMessFeedbackPage } from '../pages/admin/AdminMessFeedbackPage'
import { AdminMessOpsPage } from '../pages/admin/AdminMessOpsPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.home} element={<LandingPage />} />
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route path={ROUTES.register} element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="mess" element={<MessBrowsePage />} />
          <Route path="preferences" element={<PreferencesPage />} />
          <Route path="my-mess" element={<CurrentMessPage />} />
          <Route path="rankings" element={<RankingsPage />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="late-registration" element={<LateRegistrationPage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="feedbacks" element={<AdminFeedbacksPage />} />
            <Route path="selections" element={<AdminSelectionsPage />} />
            <Route path="mess-users" element={<AdminMessUsersPage />} />
            <Route path="mess-feedback" element={<AdminMessFeedbackPage />} />
            <Route path="mess" element={<AdminMessOpsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  )
}
