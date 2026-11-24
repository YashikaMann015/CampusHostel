import { useEffect, useState } from 'react'
import { ClipboardList, Clock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react'
import { getMyComplaints } from '../../services/complaintService'

export default function StudentDashboard() {
    const [complaints, setComplaints] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadComplaints() {
        try {
            setLoading(true)
            setError('')
            const data = await getMyComplaints()
            setComplaints(data.complaints || [])
        } catch (err) {
            setError(err.message || 'Unable to load complaints')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadComplaints()
    }, [])

    const stats = [
        {
            label: 'Total Complaints',
            value: complaints.length,
            icon: ClipboardList,
            color: 'blue',
        },
        {
            label: 'Pending',
            value: complaints.filter(c => c.status === 'PENDING').length,
            icon: Clock,
            color: 'orange',
        },
        {
            label: 'In Progress',
            value: complaints.filter(c => c.status === 'IN_PROGRESS').length,
            icon: RefreshCw,
            color: 'teal',
        },
        {
            label: 'Resolved',
            value: complaints.filter(c => ['RESOLVED', 'CLOSED'].includes(c.status)).length,
            icon: CheckCircle2,
            color: 'green',
        },
    ]

    function formatDate(date) {
        if (!date) return '—'
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
    }

    return (
        <div className="student-dashboard">
            <div className="dashboard-page-heading">
                <div>
                    <p className="dashboard-eyebrow">OVERVIEW</p>
                    <h1>Your Dashboard</h1>
                    <p>Track your hostel complaints and stay updated on their progress.</p>
                </div>
                <button className="dashboard-refresh" onClick={loadComplaints} disabled={loading}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="dashboard-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="dashboard-stats-grid">
                {stats.map(({ label, value, icon: Icon, color }) => (
                    <div className="dashboard-stat-card" key={label}>
                        <div className={`dashboard-stat-icon ${color}`}>
                            <Icon size={22} />
                        </div>
                        <div>
                            <p>{label}</p>
                            <h2>{loading ? '—' : value}</h2>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-section-card">
                <div className="dashboard-section-header">
                    <div>
                        <h2>Recent Complaints</h2>
                        <p>Your latest submitted maintenance requests</p>
                    </div>
                </div>

                {loading ? (
                    <div className="dashboard-empty">Loading your complaints...</div>
                ) : complaints.length === 0 ? (
                    <div className="dashboard-empty">
                        <ClipboardList size={34} />
                        <h3>No complaints yet</h3>
                        <p>Your submitted complaints will appear here.</p>
                    </div>
                ) : (
                    <div className="complaint-table-wrap">
                        <table className="complaint-table">
                            <thead>
                                <tr>
                                    <th>Complaint</th>
                                    <th>Category</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Submitted</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.slice(0, 5).map(complaint => (
                                    <tr key={complaint._id}>
                                        <td>
                                            <strong>{complaint.title}</strong>
                                        </td>
                                        <td>{complaint.category}</td>
                                        <td>{complaint.priority || 'MEDIUM'}</td>
                                        <td>
                                            <span className={`status-pill ${(complaint.status || 'PENDING').toLowerCase().replaceAll('_', '-')}`}>
                                                {(complaint.status || 'PENDING').replaceAll('_', ' ')}
                                            </span>
                                        </td>
                                        <td>{formatDate(complaint.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}