
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Eye, EyeOff,
  LockKeyhole, Mail, ShieldCheck,
  Building2, ClipboardCheck, Bell, AlertCircle
} from 'lucide-react'
import useAuth from '../hooks/useAuth'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function getDashboardPath(role) {
    switch (role?.toUpperCase()) {
      case 'STUDENT': return '/student'
      case 'STAFF': return '/staff'
      case 'WARDEN':
      case 'ADMIN': return '/admin'
      default: return '/'
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      setLoading(true)
      const user = await login(email.trim(), password)
      navigate(getDashboardPath(user.role), { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        <ArrowLeft size={17} />
      </Link>

      <div className="auth-layout">
        <section className="auth-showcase">
          <div className="auth-showcase-content">
            <Link to="/" className="auth-logo">
              <span className="auth-logo-icon">
                <Building2 size={23} />
              </span>
              <span>Campus<span>Hostel</span></span>
            </Link>

            <div className="auth-showcase-main">
              <span className="auth-label">SMART HOSTEL MANAGEMENT</span>
              <h1>
                Your hostel life,
                <br />
                <span>made simpler.</span>
              </h1>

              <p>
                One platform to report maintenance issues,
                track complaints, manage assignments and
                stay connected with your hostel community.
              </p>

              <div className="auth-benefits">
                <div>
                  <span className="auth-benefit-icon">
                    <ClipboardCheck size={19} />
                  </span>
                  <div>
                    <strong>Easy complaint tracking</strong>
                    <small>Follow every update in one place</small>
                  </div>
                </div>

                <div>
                  <span className="auth-benefit-icon">
                    <Bell size={19} />
                  </span>
                  <div>
                    <strong>Real-time notifications</strong>
                    <small>Stay informed about important updates</small>
                  </div>
                </div>

                <div>
                  <span className="auth-benefit-icon">
                    <ShieldCheck size={19} />
                  </span>
                  <div>
                    <strong>Role-based secure access</strong>
                    <small>Dedicated portals for every role</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="auth-showcase-footer">
              <div className="auth-online-dot" />
              A smarter way to manage campus living
            </div>
          </div>

          <div className="auth-orb auth-orb-one" />
          <div className="auth-orb auth-orb-two" />
          <div className="auth-grid-pattern" />
        </section>

        <section className="auth-form-section">
          <div className="auth-form-container">
            <div className="auth-heading">
              <span className="auth-welcome">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>Enter your credentials to access your portal.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="email">Email address</label>
                <div className="auth-input">
                  <Mail size={18} />
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <div className="auth-input">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-error" role="alert">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>{loading ? 'Signing in...' : 'Sign in'}</span>
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="register-prompt">
              <p>OR</p>
              <Link to="/register" className="register-button">
                Create an account <ArrowRight size={17} />
              </Link>
            </div>

            <div className="auth-divider">
              <span>ACCESS YOUR PORTAL</span>
            </div>

            <div className="auth-roles">
              <div><ShieldCheck size={16} /> Student</div>
              <div><ShieldCheck size={16} /> Staff</div>
              <div><ShieldCheck size={16} /> Warden / Admin</div>
            </div>

            <div className="auth-secure-note">
              <ShieldCheck size={17} />
              Secure authentication for your campus community
            </div>

            <p className="auth-copyright">
              © {new Date().getFullYear()} CampusHostel. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Login
