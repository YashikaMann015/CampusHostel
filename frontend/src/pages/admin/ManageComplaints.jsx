import { useEffect, useMemo, useState } from 'react'
import {
    ClipboardList,
    Search,
    RefreshCw,
    AlertCircle,
    UserCheck,
    CalendarDays,
    MapPin,
    X,
    Filter
} from 'lucide-react'

import { getAllComplaints } from '../../services/complaintService'
import { getAllStaff } from '../../services/userService'
import { createAssignment } from '../../services/assignmentService'

import './ManageComplaints.css'

const statusOptions = [
    'PENDING',
    'ASSIGNED',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED',
    'REJECTED'
]

const priorityOptions = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

function formatStatus(status = '') {
    return status.replaceAll('_', ' ')
}

function formatDate(date) {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    })
}

export default function ManageComplaints() {
    const [complaints, setComplaints] = useState([])
    const [staffMembers, setStaffMembers] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [priorityFilter, setPriorityFilter] = useState('ALL')

    const [selectedStaff, setSelectedStaff] = useState({})
    const [assigningId, setAssigningId] = useState(null)

    async function loadData() {
        try {
            setLoading(true)
            setError('')
            setSuccess('')

            const [complaintResponse, staffResponse] = await Promise.all([
                getAllComplaints(),
                getAllStaff()
            ])

            setComplaints(complaintResponse.complaints || [])
            setStaffMembers(staffResponse.staffMembers || [])
        } catch (err) {
            setError(err.message || 'Unable to load complaints.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const filteredComplaints = useMemo(() => {
        return complaints.filter((complaint) => {
            const searchText = search.toLowerCase()

            const matchesSearch =
                !searchText ||
                complaint.title?.toLowerCase().includes(searchText) ||
                complaint.description?.toLowerCase().includes(searchText) ||
                complaint.roomNo?.toLowerCase().includes(searchText) ||
                complaint.category?.toLowerCase().includes(searchText) ||
                complaint.studentId?.toLowerCase().includes(searchText)

            const matchesStatus =
                statusFilter === 'ALL' ||
                complaint.status === statusFilter

            const matchesPriority =
                priorityFilter === 'ALL' ||
                complaint.priority === priorityFilter

            return matchesSearch && matchesStatus && matchesPriority
        })
    }, [complaints, search, statusFilter, priorityFilter])

    async function handleAssign(complaint) {
        const staffId = selectedStaff[complaint._id]

        if (!staffId) {
            setError('Please select a staff member first.')
            return
        }

        try {
            setAssigningId(complaint._id)
            setError('')
            setSuccess('')

            await createAssignment({
                complaintId: complaint._id,
                staffId
            })

            setSelectedStaff((previous) => ({
                ...previous,
                [complaint._id]: ''
            }))

            await loadData()
            setSuccess(`Staff assigned successfully to "${complaint.title}".`)
        } catch (err) {
            setError(err.message || 'Unable to assign staff.')
        } finally {
            setAssigningId(null)
        }
    }

    const pendingCount = complaints.filter(
        (item) => item.status === 'PENDING'
    ).length

    const assignedCount = complaints.filter(
        (item) => item.status === 'ASSIGNED'
    ).length

    return (
        <div className="manage-complaints-page">
            <div className="mc-page-heading">
                <div>
                    <span className="mc-eyebrow">MANAGEMENT / COMPLAINTS</span>
                    <h1>Manage Complaints</h1>
                    <p>Review reported issues and coordinate maintenance work.</p>
                </div>

                <button
                    className="mc-refresh-button"
                    onClick={loadData}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? 'mc-spin' : ''} />
                    Refresh
                </button>
            </div>

            <div className="mc-summary-grid">
                <div className="mc-summary-card">
                    <span className="mc-summary-icon blue">
                        <ClipboardList size={20} />
                    </span>
                    <div>
                        <strong>{complaints.length}</strong>
                        <span>Total complaints</span>
                    </div>
                </div>

                <div className="mc-summary-card">
                    <span className="mc-summary-icon orange">
                        <AlertCircle size={20} />
                    </span>
                    <div>
                        <strong>{pendingCount}</strong>
                        <span>Awaiting assignment</span>
                    </div>
                </div>

                <div className="mc-summary-card">
                    <span className="mc-summary-icon teal">
                        <UserCheck size={20} />
                    </span>
                    <div>
                        <strong>{assignedCount}</strong>
                        <span>Assigned to staff</span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mc-alert mc-alert-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError('')} aria-label="Dismiss error">
                        <X size={17} />
                    </button>
                </div>
            )}

            {success && (
                <div className="mc-alert mc-alert-success">
                    <UserCheck size={18} />
                    <span>{success}</span>
                    <button onClick={() => setSuccess('')} aria-label="Dismiss message">
                        <X size={17} />
                    </button>
                </div>
            )}

            <section className="mc-table-panel">
                <div className="mc-table-heading">
                    <div>
                        <h2>All complaints</h2>
                        <p>View, filter and assign maintenance requests</p>
                    </div>
                    <span className="mc-result-count">
                        {filteredComplaints.length} results
                    </span>
                </div>

                <div className="mc-filters">
                    <div className="mc-search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search title, room, category..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <div className="mc-filter-control">
                        <Filter size={16} />
                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="ALL">All statuses</option>
                            {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                    {formatStatus(status)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mc-filter-control">
                        <select
                            value={priorityFilter}
                            onChange={(event) => setPriorityFilter(event.target.value)}
                        >
                            <option value="ALL">All priorities</option>
                            {priorityOptions.map((priority) => (
                                <option key={priority} value={priority}>
                                    {priority}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="mc-state">
                        <RefreshCw size={25} className="mc-spin" />
                        <strong>Loading complaints...</strong>
                        <span>Fetching the latest records from CampusHostel.</span>
                    </div>
                ) : filteredComplaints.length === 0 ? (
                    <div className="mc-state">
                        <ClipboardList size={30} />
                        <strong>No complaints found</strong>
                        <span>Try changing your search or filters.</span>
                    </div>
                ) : (
                    <div className="mc-table-wrap">
                        <table className="mc-table">
                            <thead>
                                <tr>
                                    <th>Complaint</th>
                                    <th>Location</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Reported</th>
                                    <th>Assign staff</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredComplaints.map((complaint) => (
                                    <tr key={complaint._id}>
                                        <td>
                                            <div className="mc-complaint-title">
                                                <strong>{complaint.title}</strong>
                                                <span>{complaint.category}</span>
                                                <small>
                                                    {complaint.description}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="mc-location">
                                                <MapPin size={15} />
                                                <span>
                                                    Room {complaint.roomNo || '—'}
                                                </span>
                                            </div>
                                            <small className="mc-student-id">
                                                Student: {complaint.studentId || '—'}
                                            </small>
                                            <small className="mc-student-id">
                                                Hostel: {complaint.hostelId || '—'}
                                            </small>
                                        </td>

                                        <td>
                                            <span className={`mc-priority ${complaint.priority?.toLowerCase()}`}>
                                                {complaint.priority || 'MEDIUM'}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`mc-status ${complaint.status?.toLowerCase()}`}>
                                                {formatStatus(complaint.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="mc-date">
                                                <CalendarDays size={14} />
                                                {formatDate(complaint.createdAt)}
                                            </div>
                                        </td>

                                        <td>
                                            {complaint.status === 'PENDING' ? (
                                                <div className="mc-assign-control">
                                                    <select
                                                        value={selectedStaff[complaint._id] || ''}
                                                        onChange={(event) =>
                                                            setSelectedStaff((previous) => ({
                                                                ...previous,
                                                                [complaint._id]: event.target.value
                                                            }))
                                                        }
                                                    >
                                                        <option value="">Select staff</option>
                                                        {staffMembers.map((staff) => (
                                                            <option
                                                                key={staff.authUserId}
                                                                value={staff.authUserId}
                                                            >
                                                                {staff.name} {staff.department ? `(${staff.department})` : ''}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <button
                                                        onClick={() => handleAssign(complaint)}
                                                        disabled={assigningId === complaint._id || staffMembers.length === 0}
                                                    >
                                                        {assigningId === complaint._id
                                                            ? 'Assigning...'
                                                            : 'Assign'}
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="mc-assigned-label">
                                                    {complaint.assignedStaffId
                                                        ? 'Staff allocated'
                                                        : '—'}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <div className="mc-page-footer">
                <span><span className="mc-live-dot" /> Live backend connection</span>
                <span>Showing {filteredComplaints.length} of {complaints.length} complaints</span>
            </div>
        </div>
    )
}

