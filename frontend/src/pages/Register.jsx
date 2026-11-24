
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    Building2,
    User,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react'
import { apiRequest } from '../services/api'

function Register() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setMessage('')

        if (!name.trim() || !email.trim() || !password) {
            setError('Please fill in all required fields.')
            return
        }

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        try {
            setIsSubmitting(true)

            const data = await apiRequest('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                }),
            })

            setMessage(
                data.message || 'Account created successfully! You can now log in.'
            )

            setName('')
            setEmail('')
            setPassword('')
            setConfirmPassword('')
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="auth-page register-page">
            <Link to="/" className="auth-back-link">
                ← Back to Home
            </Link>

            <div className="auth-layout register-layout">
                <section className="auth-showcase">
                    <div className="auth-showcase-content">
                        <Link to="/" className="auth-logo">
                            <span className="auth-logo-icon">
                                <Building2 size={24} />
                            </span>
                            <span>CampusHostel</span>
                        </Link>

                        <div className="auth-showcase-main">
                            <span className="auth-label">
                                STUDENT REGISTRATION
                            </span>

                            <h1>
                                Your campus life starts with a better
                                <span> hostel experience.</span>
                            </h1>

                            <p>
                                Create your student account to report
                                maintenance issues, track complaints and
                                stay updated.
                            </p>

                            <div className="auth-benefits">
                                <div>
                                    <ShieldCheck size={20} />
                                    <span>Secure student registration</span>
                                </div>
                                <div>
                                    <ClipboardCheckIcon />
                                    <span>Track your hostel complaints</span>
                                </div>
                                <div>
                                    <Building2 size={20} />
                                    <span>One place for hostel support</span>
                                </div>
                            </div>
                        </div>

                        <p className="auth-copyright">
                            © 2026 CampusHostel. All rights reserved.
                        </p>
                    </div>
                </section>

                <section className="auth-form-section">
                    <div className="auth-form-container">
                        <div className="auth-heading">
                            <span className="auth-label">
                                CREATE YOUR ACCOUNT
                            </span>
                            <h2>Join CampusHostel</h2>
                            <p>
                                Enter your details to create your student
                                account.
                            </p>
                        </div>

                        <form className="auth-form" onSubmit={handleSubmit}>
                            <div className="auth-field">
                                <label htmlFor="register-name">
                                    Full name
                                </label>
                                <div className="auth-input-wrapper">
                                    <User size={19} />
                                    <input
                                        id="register-name"
                                        className="auth-input"
                                        type="text"
                                        placeholder="Enter your full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        autoComplete="name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-email">
                                    Email address
                                </label>
                                <div className="auth-input-wrapper">
                                    <Mail size={19} />
                                    <input
                                        id="register-email"
                                        className="auth-input"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-password">
                                    Password
                                </label>
                                <div className="auth-input-wrapper">
                                    <LockKeyhole size={19} />
                                    <input
                                        id="register-password"
                                        className="auth-input"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Minimum 8 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="new-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />}
                                    </button>
                                </div>
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-confirm">
                                    Confirm password
                                </label>
                                <div className="auth-input-wrapper">
                                    <LockKeyhole size={19} />
                                    <input
                                        id="register-confirm"
                                        className="auth-input"
                                        type={showConfirm ? 'text' : 'password'}
                                        placeholder="Re-enter your password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        autoComplete="new-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        aria-label="Toggle confirm password visibility"
                                    >
                                        {showConfirm
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />}
                                    </button>
                                </div>
                            </div>

                            <div className="register-role-note">
                                <ShieldCheck size={18} />
                                <span>
                                    Student account only. Staff and
                                    administrator accounts are managed
                                    separately.
                                </span>
                            </div>

                            {error && (
                                <div className="register-message register-error">
                                    <AlertCircle size={18} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {message && (
                                <div className="register-message register-success">
                                    <CheckCircle2 size={18} />
                                    <span>{message}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting
                                    ? 'Creating account...'
                                    : 'Create student account'}
                                {!isSubmitting && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <div className="register-login-link">
                            Already have an account? <Link to="/login">Sign in</Link>
                        </div>

                        <div className="auth-secure-note">
                            <ShieldCheck size={17} />
                            Your account is protected with secure authentication.
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}

function ClipboardCheckIcon() {
    return <ShieldCheck size={20} />
}

export default Register
