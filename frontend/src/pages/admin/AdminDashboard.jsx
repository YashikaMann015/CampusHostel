
import { useEffect, useState } from 'react'
import {
    ClipboardList,
    Clock3,
    UserCheck,
    Wrench,
    CheckCircle2,
    RefreshCw,
    AlertCircle,
    ArrowUpRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAnalyticsOverview } from '../../services/analyticsService'

const statCards = [
    {
        key: 'totalComplaints',
        label: 'Total Complaints',
        icon: ClipboardList,
        color: 'blue',
        description: 'All reported issues'
    },
    {
        key: 'pendingComplaints',
        label: 'Pending',
        icon: Clock3,
        color: 'orange',
        description: 'Awaiting assignment'
    },
    {
        key: 'assignedComplaints',
        label: 'Assigned',
        icon: UserCheck,
        color: 'teal',
        description: 'Allocated to staff'
    },
    {
        key: 'inProgressComplaints',
        label: 'In Progress',
        icon: Wrench,
        color: 'purple',
        description: 'Currently being handled'
    },
    {
        key: 'resolvedComplaints',
        label: 'Resolved',
        icon: CheckCircle2,
        color: 'green',
        description: 'Work marked complete'
    }
]

const statusRows = [
    { key: 'pendingComplaints', label: 'Pending', color: 'orange' },
    { key: 'assignedComplaints', label: 'Assigned', color: 'teal' },
    { key: 'inProgressComplaints', label: 'In Progress', color: 'blue' },
    { key: 'resolvedComplaints', label: 'Resolved', color: 'green' },
    { key: 'closedComplaints', label: 'Closed', color: 'gray' },
    { key: 'rejectedComplaints', label: 'Rejected', color: 'red' }
]

export default function AdminDashboard() {
    const [overview, setOverview] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadOverview() {
        try {
            setLoading(true)
            setError('')
            const response = await getAnalyticsOverview()
            setOverview(response.overview)
        } catch (err) {
            setError(err.message || 'Unable to load dashboard statistics.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadOverview()
    }, [])

    const total = overview?.totalComplaints || 0

    return (
        <div className="admin-dashboard">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-eyebrow">OVERVIEW</span>
                    <h1>Good day, Warden</h1>
                    <p>Here is what is happening across your hostel today.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={loadOverview}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? 'admin-spin' : ''} />
                    Refresh data
                </button>
            </div>

            {error && (
                <div className="admin-error">
                    <AlertCircle size={19} />
                    <div>
                        <strong>Could not load analytics</strong>
                        <p>{error}</p>
                        <button onClick={loadOverview}>Try again</button>
                    </div>
                </div>
            )}

            <div className="admin-stats-grid">
                {statCards.map(({ key, label, icon: Icon, color, description }) => (
                    <div className="admin-stat-card" key={key}>
                        <div className="admin-stat-top">
                            <span className={`admin-stat-icon ${color}`}>
                                <Icon size={20} />
                            </span>
                            <ArrowUpRight size={17} className="admin-stat-arrow" />
                        </div>

                        <div className="admin-stat-value">
                            {loading ? '—' : (overview?.[key] ?? 0)}
                        </div>
                        <strong>{label}</strong>
                        <small>{description}</small>
                    </div>
                ))}
            </div>

            <div className="admin-dashboard-grid">
                <section className="admin-panel admin-status-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <h2>Complaint status</h2>
                            <p>Current distribution of reported complaints</p>
                        </div>
                        <span className="admin-panel-total">
                            {loading ? '—' : total} total
                        </span>
                    </div>

                    <div className="admin-status-list">
                        {statusRows.map(({ key, label, color }) => {
                            const value = overview?.[key] || 0
                            const percentage = total > 0 ? (value / total) * 100 : 0

                            return (
                                <div className="admin-status-row" key={key}>
                                    <div className="admin-status-label">
                                        <span className={`admin-status-dot ${color}`} />
                                        <span>{label}</span>
                                        <strong>{loading ? '—' : value}</strong>
                                    </div>
                                    <div className="admin-progress-track">
                                        <div
                                            className={`admin-progress-fill ${color}`}
                                            style={{ width: `${loading ? 0 : percentage}%` }}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </section>

                <section className="admin-panel admin-quick-panel">
                    <div className="admin-panel-heading">
                        <div>
                            <h2>Quick actions</h2>
                            <p>Common management tasks</p>
                        </div>
                    </div>

                    <Link to="/admin/complaints" className="admin-action-link">
                        <span className="admin-action-icon"><ClipboardList size={19} /></span>
                        <span>
                            <strong>Review complaints</strong>
                            <small>View and manage all submissions</small>
                        </span>
                        <ArrowUpRight size={17} />
                    </Link>

                    <Link to="/admin/assign-staff" className="admin-action-link">
                        <span className="admin-action-icon"><UserCheck size={19} /></span>
                        <span>
                            <strong>Assign maintenance staff</strong>
                            <small>Allocate pending work to your team</small>
                        </span>
                        <ArrowUpRight size={17} />
                    </Link>

                    <Link to="/admin/analytics" className="admin-action-link">
                        <span className="admin-action-icon"><Wrench size={19} /></span>
                        <span>
                            <strong>View analytics</strong>
                            <small>Explore trends and priorities</small>
                        </span>
                        <ArrowUpRight size={17} />
                    </Link>
                </section>
            </div>

            <div className="admin-dashboard-footer">
                <span><span className="admin-live-dot" /> Connected to CampusHostel Analytics</span>
                <span>Data is loaded from your backend services</span>
            </div>
        </div>
    )
}
