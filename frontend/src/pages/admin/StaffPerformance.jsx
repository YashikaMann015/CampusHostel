
import { useEffect, useState } from 'react'
import {
    RefreshCw, AlertCircle, Users,
    CheckCircle2, Wrench, Trophy
} from 'lucide-react'
import { getStaffPerformance } from '../../services/analyticsService'

export default function StaffPerformance() {
    const [staff, setStaff] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadPerformance() {
        try {
            setLoading(true)
            setError('')

            const response = await getStaffPerformance()
            setStaff(response.staffPerformance || [])
        } catch (err) {
            setError(err.message || 'Unable to load staff performance.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadPerformance()
    }, [])

    const totalAssigned = staff.reduce(
        (sum, member) => sum + (member.totalAssignedComplaints || 0), 0
    )

    const totalCompleted = staff.reduce(
        (sum, member) => sum + (member.completedComplaints || 0), 0
    )

    const totalInProgress = staff.reduce(
        (sum, member) => sum + (member.inProgressComplaints || 0), 0
    )

    return (
        <div className="admin-dashboard">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-eyebrow">TEAM MANAGEMENT</span>
                    <h1>Staff Performance</h1>
                    <p>Monitor workload, completed work and team performance.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={loadPerformance}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="admin-error">
                    <AlertCircle size={19} />
                    <div>
                        <strong>Could not load staff performance</strong>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon blue">
                            <Users size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : staff.length}
                    </div>
                    <strong>Team members</strong>
                    <small>Registered staff profiles</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon teal">
                            <Wrench size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : totalAssigned}
                    </div>
                    <strong>Total assigned</strong>
                    <small>Complaints allocated to team</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon green">
                            <CheckCircle2 size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : totalCompleted}
                    </div>
                    <strong>Completed</strong>
                    <small>Resolved or closed complaints</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon orange">
                            <Trophy size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : totalInProgress}
                    </div>
                    <strong>In progress</strong>
                    <small>Work currently underway</small>
                </div>
            </div>

            <section className="admin-panel" style={{
                marginTop: 24,
                padding: 22
            }}>
                <div className="admin-panel-heading">
                    <div>
                        <h2>Maintenance team</h2>
                        <p>Individual performance based on assigned complaints.</p>
                    </div>
                    <span className="admin-panel-total">
                        {staff.length} members
                    </span>
                </div>

                {loading ? (
                    <p>Loading staff performance...</p>
                ) : staff.length === 0 ? (
                    <p style={{ color: '#64748b', padding: 20 }}>
                        No staff performance records found.
                    </p>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 17,
                        marginTop: 22
                    }}>
                        {staff.map((member, index) => (
                            <article
                                key={member.staffId}
                                style={{
                                    border: '1px solid #e1e8f0',
                                    borderRadius: 14,
                                    padding: 20,
                                    background: '#fff'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12
                                }}>
                                    <div style={{
                                        height: 46,
                                        width: 46,
                                        borderRadius: 13,
                                        display: 'grid',
                                        placeItems: 'center',
                                        background: '#e8f3f5',
                                        color: '#126c78',
                                        fontWeight: 800,
                                        fontSize: 18
                                    }}>
                                        {(member.name || 'S').charAt(0).toUpperCase()}
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <strong style={{
                                            color: '#172b4d',
                                            display: 'block'
                                        }}>
                                            {member.name}
                                        </strong>
                                        <small style={{ color: '#64748b' }}>
                                            {member.department}
                                        </small>
                                    </div>

                                    {index === 0 && member.completedComplaints > 0 && (
                                        <Trophy size={19} color="#c18a30" />
                                    )}
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginTop: 23,
                                    marginBottom: 8
                                }}>
                                    <span style={{ fontSize: 13, color: '#64748b' }}>
                                        Completion rate
                                    </span>
                                    <strong style={{ color: '#126c78' }}>
                                        {member.completionRate}%
                                    </strong>
                                </div>

                                <div style={{
                                    height: 9,
                                    background: '#edf1f6',
                                    borderRadius: 20,
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        height: '100%',
                                        width: `${Math.min(member.completionRate || 0, 100)}%`,
                                        background: '#168b91',
                                        borderRadius: 20
                                    }} />
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 10,
                                    marginTop: 20
                                }}>
                                    {[
                                        ['Assigned', member.totalAssignedComplaints],
                                        ['Completed', member.completedComplaints],
                                        ['In progress', member.inProgressComplaints],
                                        ['Resolved', member.resolvedComplaints]
                                    ].map(([label, value]) => (
                                        <div key={label} style={{
                                            background: '#f7f9fc',
                                            borderRadius: 9,
                                            padding: 12
                                        }}>
                                            <strong style={{
                                                display: 'block',
                                                fontSize: 20,
                                                color: '#172b4d'
                                            }}>
                                                {value ?? 0}
                                            </strong>
                                            <small style={{ color: '#64748b' }}>
                                                {label}
                                            </small>
                                        </div>
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}
