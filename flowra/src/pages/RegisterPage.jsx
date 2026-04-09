import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { authApi } from '../api'
import useAuthStore from '../store/authStore'
import useUiStore from '../store/uiStore'

function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const { addToast } = useUiStore()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      await authApi.register(form)
      const res = await authApi.login({
        email: form.email,
        password: form.password,
      })
      const { user, accessToken, refreshToken } = res.data
      login(user, accessToken, refreshToken)
      addToast('Welcome to Flowra! 🌸', 'success')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '16px' }}>
            <div className="text-center mb-4">
              <h2 className="fw-bold">🌸 {t('auth.register')}</h2>
              <p className="text-muted">Join Flowra today</p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="row mb-3">
                <div className="col">
                  <label className="form-label fw-semibold">{t('auth.firstName')}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="col">
                  <label className="form-label fw-semibold">{t('auth.lastName')}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">{t('auth.email')}</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">{t('auth.password')}</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">{t('auth.confirmPassword')}</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn w-100 text-white fw-bold"
                style={{ backgroundColor: '#e91e8c', borderRadius: '25px', padding: '10px' }}
                disabled={loading}
              >
                {loading ? t('common.loading') : t('auth.register')}
              </button>
            </form>

            <p className="text-center mt-3 mb-0">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" style={{ color: '#e91e8c' }}>
                {t('auth.login')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage