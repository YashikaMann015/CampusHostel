
import { useEffect, useMemo, useState } from 'react'
import {
    Users, ClipboardList, Search, RefreshCw,
    UserCheck, AlertCircle, CheckCircle2
} from 'lucide-react'
import { getAllComplaints } from '../../services/complaintService'
import { getAllStaff } from '../../services/userService'
import { createAssignment } from '../../services/assignmentService'

export default function AssignStaff() {
    const [complaints, setComplaints] = useState([])
    const [staff, setStaff] = useState([])
    const [selectedStaff, setSelectedStaff] = useState({})
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [assigning, setAssigning] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadData() {
        try {
            setLoading(true)
            setError('')

            const [complaintResponse, staffResponse] = await Promise.all([
                getAllComplaints(),
                getAllStaff()
            ])

            setComplaints(complaintResponse.complaints || [])
            setStaff(staffResponse.staffMembers || [])
        } catch (err) {
            setError(err.message || 'Unable to load assignment data.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const pendingComplaints = useMemo(() => {
        return complaints.filter(complaint => {
            const matchesStatus = complaint.status === 'PENDING'
            const query = search.toLowerCase()

            const matchesSearch =
                (complaint.title || '').toLowerCase().includes(query) ||
                (complaint.category || '').toLowerCase().includes(query) ||
                (complaint.roomNo || '').toLowerCase().includes(query)

            return matchesStatus && matchesSearch
        })
    }, [complaints, search])

    async function handleAssign(complaint) {
        const staffId = selectedStaff[complaint._id]

        if (!staffId) {
            setError('Please select a staff member first.')
            return
        }

        try {
            setAssigning(complaint._id)
            setError('')
            setSuccess('')

            await createAssignment({
                complaintId: complaint._id,
                staffId
            })

            setSuccess(`Staff assigned successfully to "${complaint.title}".`)
            setSelectedStaff(current => {
                const updated = { ...current }
                delete updated[complaint._id]
                return updated
            })

            await loadData()
        } catch (err) {
            setError(err.message || 'Unable to assign staff.')
        } finally {
            setAssigning('')
        }
    }

    const assignedCount = complaints.filter(
        item => item.status === 'ASSIGNED'
    ).length

    const inProgressCount = complaints.filter(
        item => item.status === 'IN_PROGRESS'
    ).length

    return (
        <div className="admin-dashboard">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-eyebrow">WORKFORCE MANAGEMENT</span>
                    <h1>Assign Staff</h1>
                    <p>Allocate pending maintenance complaints to your team.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={loadData}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon blue">
                            <ClipboardList size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : pendingComplaints.length}
                    </div>
                    <strong>Pending complaints</strong>
                    <small>Waiting for assignment</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon teal">
                            <UserCheck size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : assignedCount}
                    </div>
                    <strong>Assigned</strong>
                    <small>Allocated to staff</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon orange">
                            <RefreshCw size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : inProgressCount}
                    </div>
                    <strong>In progress</strong>
                    <small>Currently being handled</small>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-top">
                        <span className="admin-stat-icon green">
                            <Users size={20} />
                        </span>
                    </div>
                    <div className="admin-stat-value">
                        {loading ? '—' : staff.length}
                    </div>
                    <strong>Available staff profiles</strong>
                    <small>Registered maintenance team</small>
                </div>
            </div>

            {error && (
                <div className="admin-error">
                    <AlertCircle size={19} />
                    <div>
                        <strong>Action required</strong>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            {success && (
                <div className="admin-success-message">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            <section className="admin-panel" style={{ marginTop: 24 }}>
                <div className="admin-panel-heading">
                    <div>
                        <h2>Pending work allocation</h2>
                        <p>Select a staff member for each complaint.</p>
                    </div>
                    <span className="admin-panel-total">
                        {pendingComplaints.length} pending
                    </span>
                </div>

                <div style={{ position: 'relative', margin: '18px 0' }}>
                    <Search
                        size={18}
                        style={{
                            position: 'absolute',
                            left: 13,
                            top: 13,
                            color: '#8291a5'
                        }}
                    />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search complaint, category or room..."
                        style={{
                            width: '100%',
                            padding: '12px 14px 12px 42px',
                            border: '1px solid #dce4ed',
                            borderRadius: 10,
                            fontSize: 14,
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                {loading ? (
                    <p>Loading complaints and staff...</p>
                ) : pendingComplaints.length === 0 ? (
                    <div style={{
                        padding: 35,
                        textAlign: 'center',
                        color: '#64748b'
                    }}>
                        <CheckCircle2 size={34} />
                        <h3>No pending complaints</h3>
                        <p>All current complaints have been assigned or processed.</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: 16
                    }}>
                        {pendingComplaints.map(complaint => (
                            <article
                                key={complaint._id}
                                style={{
                                    border: '1px solid #e1e8f0',
                                    borderRadius: 13,
                                    padding: 18,
                                    background: '#fff'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    gap: 10,
                                    alignItems: 'center'
                                }}>
                                    <span style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        color: '#b45309',
                                        background: '#fff7ed',
                                        padding: '5px 9px',
                                        borderRadius: 20
                                    }}>
                                        {complaint.priority || 'MEDIUM'}
                                    </span>

                                    <span style={{
                                        fontSize: 11,
                                        color: '#64748b'
                                    }}>
                                        {complaint.category}
                                    </span>
                                </div>

                                <h3 style={{
                                    fontSize: 17,
                                    margin: '15px 0 8px',
                                    color: '#172b4d'
                                }}>
                                    {complaint.title}
                                </h3>

                                <p style={{
                                    fontSize: 13,
                                    color: '#64748b',
                                    lineHeight: 1.6
                                }}>
                                    {complaint.description || 'No description provided.'}
                                </p>

                                <div style={{
                                    fontSize: 12,
                                    color: '#64748b',
                                    margin: '14px 0'
                                }}>
                                    Room: <strong>{complaint.roomNo || '—'}</strong>
                                    {' · '}
                                    Hostel: <strong>{complaint.hostelId || '—'}</strong>
                                </div>

                                <label style={{
                                    display: 'block',
                                    fontSize: 12,
                                    fontWeight: 700,
                                    marginBottom: 7,
                                    color: '#334155'
                                }}>
                                    ASSIGN TO STAFF
                                </label>

                                <select
                                    value={selectedStaff[complaint._id] || ''}
                                    onChange={e => setSelectedStaff(current => ({
                                        ...current,
                                        [complaint._id]: e.target.value
                                    }))}
                                    style={{
                                        width: '100%',
                                        padding: 11,
                                        borderRadius: 9,
                                        border: '1px solid #dce4ed',
                                        background: '#fff',
                                        marginBottom: 12
                                    }}
                                >
                                    <option value="">Choose staff member</option>
                                    {staff.map(member => (
                                        <option
                                            key={member.authUserId}
                                            value={member.authUserId}
                                        >
                                            {member.name} — {member.department || 'Maintenance'}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    onClick={() => handleAssign(complaint)}
                                    disabled={
                                        !selectedStaff[complaint._id] ||
                                        assigning === complaint._id ||
                                        staff.length === 0
                                    }
                                    style={{
                                        width: '100%',
                                        padding: 11,
                                        border: 0,
                                        borderRadius: 9,
                                        background: '#12365a',
                                        color: '#fff',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        opacity: assigning === complaint._id ? 0.6 : 1
                                    }}
                                >
                                    {assigning === complaint._id
                                        ? 'Assigning...'
                                        : 'Assign complaint'}
                                </button>
                            </article>
                        ))}
                    </div>
                )}

                {!loading && staff.length === 0 && (
                    <p style={{ color: '#b45309', marginTop: 16 }}>
                        No staff profiles found. Please check User Service.
                    </p>
                )}
            </section>
        </div>
    )
}
