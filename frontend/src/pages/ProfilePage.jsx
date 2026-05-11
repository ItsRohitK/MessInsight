import { useState } from 'react'
import toast from 'react-hot-toast'
import { PageTransition } from '../components/PageTransition'
import { Card, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { useAuthStore } from '../stores/authStore'
import * as authApi from '../api/auth.api'
import { PASSWORD_HINT } from '../constants'
import { getErrorMessage } from '../utils/errorMessage'

export function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const refreshProfile = useAuthStore((s) => s.refreshProfile)
  const [pwd, setPwd] = useState({
    currentPassword: '',
    newPassword: '',
  })
 const [image, setImage] = useState(user?.profileImage||"")
  const handleUpdateImage = async (e) => {

  const file = e.target.files[0];

  if (!file) return;

  const formData = new FormData();

  formData.append(
    "profileImage",
    file
  );

  try {

    const { data } =
      await authApi.updateProfileImage(
        formData
      );
setImage(data.user.profileImage)
    toast.success(
      "Profile image updated"
    );

  } catch(err){
    console.log(err)
    toast.error(
      "Update failed"
    );
  }
};
  const [busy, setBusy] = useState(false)

  async function onChangePassword(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await authApi.changePassword(pwd)
      toast.success('Password updated')
      setPwd({ currentPassword: '', newPassword: '' })
      await refreshProfile()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update password'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
         <div className="flex items-center justify-between gap-4">

  <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
    Profile
  </h1>

  <div className="relative w-fit">

    <div>{
  image ? (

    <img
      src={image}
      alt="Profile"
      className="
        h-15 w-15
        rounded-full
        object-cover
        sm:h-15 sm:w-15
      "
    />

  ) : (

    <div
      className="
        flex h-15 w-15
        flex-shrink-0
        items-center
        justify-center
        rounded-full
        bg-brand-900
        text-sm font-semibold
        text-white
        sm:h-15 sm:w-15
      "
    >
      {user.name[0]}
    </div>

  )
}
</div>
    <label
      className="
        absolute bottom-0 right-0
        flex cursor-pointer
        items-center justify-center
        rounded-full
        bg-brand-600
        p-1 text-white
        shadow-md
        transition hover:bg-brand-700
      "
    >
      ✏️

      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUpdateImage}
      />
    </label>

  </div>

</div>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Account details from{' '}
            <code className="rounded bg-surface-100 px-1 dark:bg-surface-800">/api/auth/details</code>
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your information</CardTitle>
            <CardDescription>Read-only fields mirror the backend user document.</CardDescription>
          </CardHeader>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">Name</dt>
              <dd className="mt-1 text-slate-900 dark:text-white">{user?.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">Roll</dt>
              <dd className="mt-1 text-slate-900 dark:text-white">{user?.roll}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase text-slate-500">Email</dt>
              <dd className="mt-1 text-slate-900 dark:text-white">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase text-slate-500">Role</dt>
              <dd className="mt-1">
                <Badge variant={user?.role === 'admin' ? 'warning' : 'default'}>
                  {user?.role}
                </Badge>
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>POST /api/auth/changePassword — same strength rules as registration.</CardDescription>
          </CardHeader>
          <form onSubmit={onChangePassword} className="space-y-4">
            <Input
              label="Current password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={pwd.currentPassword}
              onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
              required
            />
            <Input
              label="New password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={pwd.newPassword}
              onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
              required
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">{PASSWORD_HINT}</p>
            <Button type="submit" disabled={busy}>
              {busy ? 'Updating…' : 'Update password'}
            </Button>
          </form>
        </Card>
      </div>
    </PageTransition>
  )
}
