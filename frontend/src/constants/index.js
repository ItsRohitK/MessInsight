/** Empty in dev: requests use Vite proxy to backend. In prod: full API origin, no trailing slash. */
export const API_BASE = import.meta.env.VITE_API_URL || ''

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  app: '/app',
  profile: '/app/profile',
  mess: '/app/mess',
  preferences: '/app/preferences',
  currentMess: '/app/my-mess',
  rankings: '/app/rankings',
  feedback: '/app/feedback',
  lateRegistration: '/app/late-registration',
  admin: '/admin',
  adminUsers: '/admin/users',
  adminFeedbacks: '/admin/feedbacks',
  adminSelections: '/admin/selections',
  adminMessUsers: '/admin/mess-users',
  adminMessFeedback: '/admin/mess-feedback',
  adminMess: '/admin/mess',
}

export const PASSWORD_HINT =
  '8+ characters with uppercase, lowercase, number, and special character (@$!%*?&)'
