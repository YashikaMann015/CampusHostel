import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard,
    ClipboardList,
    Users,
    ChartNoAxesCombined,
    Trophy,
    LogOut,
    Building2,
    Menu,
    Bell
} from 'lucide-react'
import { useState } from 'react'
import useAuth from '../hooks/useAuth'
import '../styles/admin.css'

const navigation = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Manage Complaints', path: '/admin/complaints', icon: ClipboardList },
    { label: 'Assign Staff', path: '/admin/assign-staff', icon: Users },
    { label: 'Analytics', path: '/admin/analytics', icon: ChartNoAxesCombined },
    { label: 'Staff Performance', path: '/admin/staff-performance', icon: Trophy }
]

export default function AdminLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [mobileOpen, setMobileOpen] = useState(false)

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className="admin-shell">
            {mobileOpen && (
                <button
                    className="admin-mobile-overlay"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation"
                />
            )}

            <aside className={`admin-sidebar ${mobileOpen ? 'admin-sidebar-open' : ''}`}>
                <div className="admin-brand">
                    <span className="admin-brand-icon"><Building2 size={22} /></span>
                    <span>Campus<span>Hostel</span></span>
                </div>

                <div className="admin-workspace">
                    <span className="admin-workspace-dot" />
                    WARDEN WORKSPACE
                </div>

                <div className="admin-nav-label">MAIN MENU</div>

                <nav className="admin-navigation">
                    {navigation.map(({ label, path, icon: Icon, end }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={end}
                            className={({ isActive }) =>
                                `admin-nav-link ${isActive ? 'active' : ''}`
                            }
                            onClick={() => setMobileOpen(false)}
                        >
                            <Icon size={19} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-sidebar-help">
                        <ShieldIcon />
                        <div>
                            <strong>Secure workspace</strong>
                            <small>Authorized access only</small>
                        </div>
                    </div>

                    <button className="admin-logout" onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <button
                        className="admin-menu-button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open navigation"
                    >
                        <Menu size={21} />
                    </button>

                    <div className="admin-topbar-title">
                        <span>CampusHostel / Warden Portal</span>
                        <strong>Management Console</strong>
                    </div>

                    <div className="admin-topbar-user">
                        <div className="admin-topbar-avatar">
                            {(user?.name || user?.email || 'W').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user?.name || user?.email || 'Warden'}</strong>
                            <small>{user?.role || 'WARDEN'}</small>
                        </div>
                        <Bell size={19} className="admin-topbar-bell" />
                    </div>
                </header>

                <div className="admin-content">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

function ShieldIcon() {
    return (
        <span className="admin-help-icon">
            <Building2 size={18} />
        </span>
    )
}
