import { useEffect, useState } from 'react'
import {
    ClipboardList,
    Clock3,
    Wrench,
    CheckCircle2,
    RefreshCw,
    ArrowRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyAssignments } from '../../services/assignmentService'
import { getAssignedComplaints } from '../../services/complaintService'

export default function StaffDashboard() {
    const [assignments, setAssignments] = useState([])
    const [complaints, setComplaints] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadDashboard() {
        try {
            setLoading(true)
            setError('')

            const [assignmentData, complaintData] = await Promise.all([
                getMyAssignments(),
                getAssignedComplaints()
            ])

            setAssignments(assignmentData.assignments || [])
            setComplaints(complaintData.complaints || [])
        } catch (err) {
            setError(err.message || 'Unable to load dashboard')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const stats = [
        {
            label: 'Total Assignments',
            value: assignments.length,
            icon: ClipboardList,
            color: 'blue'
        },
        {
            label: 'Awaiting Acceptance',
            value: assignments.filter(item => item.status === 'ASSIGNED').length,
            icon: Clock3,
            color: 'orange'
        },
        {
            label: 'In Progress',
            value: assignments.filter(item => item.status === 'IN_PROGRESS').length,
            icon: Wrench,
            color: 'teal'
        },
        {
            label: 'Completed',
            value: assignments.filter(item => item.status === 'COMPLETED').length,
            icon: CheckCircle2,
            color: 'green'
        }
    ]

    const complaintMap = new Map(
        complaints.map(item => [String(item._id), item])
    )

    const recentAssignments = assignments.slice(0, 5)

    if (loading) {
        return <div className="dashboard-loading">Loading staff dashboard...</div>
    }

    return (
        <div>
            <div className="dashboard-page-heading">
                <div>
                    <p className="dashboard-eyebrow">WORK OVERVIEW</p>
                    <h1>Staff Dashboard</h1>
                    <p>Track your assigned maintenance tasks and work progress.</p>
                </div>

                <button className="dashboard-refresh" onClick={loadDashboard}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && <div className="dashboard-error">{error}</div>}

            <div className="dashboard-stats-grid">
                {stats.map(({ label, value, icon: Icon, color }) => (
                    <div className="dashboard-stat-card" key={label}>
                        <div className={`dashboard-stat-icon ${color}`}>
                            <Icon size={22} />
                        </div>
                        <div>
                            <p>{label}</p>
                            <h2>{value}</h2>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-section-card">
                <div className="dashboard-section-header staff-section-heading">
                    <div>
                        <h2>Recent Assignments</h2>
                        <p>Your latest assigned maintenance work</p>
                    </div>
                    <Link to="/staff/assignments" className="staff-view-link">
                        View all <ArrowRight size={15} />
                    </Link>
                </div>

                {recentAssignments.length === 0 ? (
                    <div className="dashboard-empty">
                        <ClipboardList size={35} />
                        <h3>No assignments yet</h3>
                        <p>New tasks assigned by the warden will appear here.</p>
                    </div>
                ) : (
                    <div className="complaint-table-wrap">
                        <table className="complaint-table">
                            <thead>
                                <tr>
                                    <th>Complaint</th>
                                    <th>Room</th>
                                    <th>Priority</th>
                                    <th>Assignment Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentAssignments.map(assignment => {
                                    const complaint = complaintMap.get(
                                        String(assignment.complaintId)
                                    )

                                    return (
                                        <tr key={assignment._id}>
                                            <td>
                                                <strong>
                                                    {complaint?.title || 'Complaint details unavailable'}
                                                </strong>
                                            </td>
                                            <td>{complaint?.roomNo || '—'}</td>
                                            <td>{complaint?.priority || '—'}</td>
                                            <td>
                                                <span className={`status-pill ${assignment.status.toLowerCase().replace('_', '-')}`}>
                                                    {assignment.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
