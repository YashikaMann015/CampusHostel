import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ClipboardList, PlusCircle, Bell, LogOut, Building2 } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import '../styles/dashboard.css'

export default function StudentLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate('/login')
    }

    const links = [
        { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/student/complaints', label: 'My Complaints', icon: ClipboardList },
        { to: '/student/submit-complaint', label: 'Submit Complaint', icon: PlusCircle },
        { to: '/student/notifications', label: 'Notifications', icon: Bell },
    ]

    return (
        <div className="dashboard-shell">
            <aside className="dashboard-sidebar">
                <div className="dashboard-brand">
                    <Building2 size={27} />
                    <span>CampusHostel</span>
                </div>

                <p className="sidebar-label">STUDENT PORTAL</p>

                <nav className="dashboard-nav">
                    {links.map(({ to, label, icon: Icon, end }) => (
                        <NavLink key={to} to={to} end={end} className={({ isActive }) =>
                            `dashboard-nav-link ${isActive ? 'active' : ''}`
                        }>
                            <Icon size={19} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <button className="dashboard-logout" onClick={handleLogout}>
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-topbar">
                    <div>
                        <p className="dashboard-topbar-label">STUDENT WORKSPACE</p>
                        <h2>Welcome, {user?.name || 'Student'}</h2>
                    </div>
                    <div className="dashboard-user">
                        <div className="dashboard-avatar">
                            {(user?.name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user?.name || 'Student'}</strong>
                            <span>Student</span>
                        </div>
                    </div>
                </header>

                <section className="dashboard-content">
                    <Outlet />
                </section>
            </main>
        </div>
    )
}