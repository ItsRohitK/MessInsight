import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ROUTES, PASSWORD_HINT } from '../constants'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../stores/authStore'
import { getErrorMessage } from '../utils/errorMessage'

export function RegisterPage() {
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState(null);
const [imagePreview, setImagePreview] = useState("");
  const [form, setForm] = useState({
    name: '',
    roll: '',
    email: '',
    password: '',
  })
const handleImage = (e) => {

  const file = e.target.files[0];

  if (!file) return;

  setImage(file);

  setImagePreview(
    URL.createObjectURL(file)
  );
};
const removeImage = () => {

    setImage(null);

    setImagePreview("");
  };
  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
formData.append("roll", form.roll.trim());
formData.append(
  "email",
  form.email.trim().toLowerCase()
);
formData.append("password", form.password);
formData.append("role", "student");

if (image) {
  formData.append("profileImage", image);
}

await register(formData);
      toast.success('Account created')
      navigate(ROUTES.app, { replace: true })
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Create your student profile. Admins are created in the database.">
      <h1 className="mb-6 text-center font-display text-2xl font-bold text-slate-900 dark:text-white">
        Register
      </h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Full name"
          name="name"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          required
        />
        <Input
          label="Roll number"
          name="roll"
          value={form.roll}
          onChange={(e) => setForm((f) => ({ ...f, roll: e.target.value }))}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          required
        />
        <div className="flex flex-col items-center gap-3">

  {/* Preview */}

  {
    imagePreview ? (

      <img
        src={imagePreview}
        alt="Profile Preview"
        className="
          h-24 w-24
          rounded-full
          object-cover
          border-4 border-white
          shadow-lg
        "
      />

    ) : (

      <div
        className="
          flex h-24 w-24
          items-center justify-center
          rounded-full
          bg-slate-200
          text-3xl
          text-slate-500
          dark:bg-slate-700
        "
      >
        👤
      </div>

    )
  }

  {/* Upload Button */}

  <label
    className="
      cursor-pointer rounded-xl
      bg-brand-600 px-4 py-2
      text-sm font-medium text-white
      transition hover:bg-brand-700
    "
  >
    Choose Image

    <input
      type="file"
      accept="image/*"
      onChange={handleImage}
      className="hidden"
    />
  </label>

  {/* Remove Button */}

  {
    imagePreview && (

      <button
        type="button"
        onClick={removeImage}
        className="
          text-sm font-medium
          text-red-500
          hover:text-red-600
        "
      >
        Remove Image
      </button>

    )
  }

</div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{PASSWORD_HINT}</p>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already registered?{' '}
        <Link className="font-medium text-brand-600 hover:underline" to={ROUTES.login}>
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
