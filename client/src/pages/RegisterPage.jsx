import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate } from 'react-router-dom'
import { clearAuthError, registerUser } from '../features/auth/authSlice'

function RegisterPage() {
  const dispatch = useDispatch()
  const { isAuthenticated, authActionLoading, error } = useSelector((state) => state.auth)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [validationError, setValidationError] = useState('')

  useEffect(() => () => dispatch(clearAuthError()), [dispatch])

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setValidationError('')

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      setValidationError('All fields are required.')
      return
    }
    if (form.password.length < 6) {
      setValidationError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }

    dispatch(registerUser({
      name: form.name,
      email: form.email,
      password: form.password,
    }))
  }

  const displayError = validationError || error

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-600">Join ShopSphere and start shopping.</p>

        {displayError && (
          <div role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {displayError}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          {[
            ['name', 'Name', 'text', 'name'],
            ['email', 'Email', 'email', 'email'],
            ['password', 'Password', 'password', 'new-password'],
            ['confirmPassword', 'Confirm password', 'password', 'new-password'],
          ].map(([fieldName, label, type, autoComplete]) => (
            <label className="block" key={fieldName}>
              <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
              <input
                type={type}
                name={fieldName}
                value={form[fieldName]}
                onChange={handleChange}
                autoComplete={autoComplete}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={authActionLoading}
            className="flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {authActionLoading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-700 hover:text-indigo-900">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
