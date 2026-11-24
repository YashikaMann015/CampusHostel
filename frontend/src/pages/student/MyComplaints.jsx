
import { useEffect, useState } from 'react'
import {
    ClipboardList, RefreshCw, CheckCircle2,
    Clock3, CalendarDays, MapPin
} from 'lucide-react'
import { getMyComplaints, closeComplaint } from '../../services/complaintService'
import '../../styles/dashboard.css'

function formatDate(date) {
    if (!date) return 'Date unavailable'
    return new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function getStatusClass(status) {
    return `mc-status-${(status || 'pending').toLowerCase().replaceAll('_', '-')}`
}

export default function MyComplaints() {
    const [complaints, setComplaints] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [closingId, setClosingId] = useState(null)
    const [filter, setFilter] = useState('ALL')

    async function loadComplaints() {
        try {
            setLoading(true)
            setError('')
            const data = await getMyComplaints()
            setComplaints(data.complaints || [])
        } catch (err) {
            setError(err.message || 'Unable to load complaints.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadComplaints()
    }, [])

    async function handleClose(id) {
        try {
            setClosingId(id)
            setError('')
            setSuccess('')
            await closeComplaint(id)
            setSuccess('Your complaint has been closed successfully.')
            await loadComplaints()
        } catch (err) {
            setError(err.message || 'Unable to close complaint.')
        } finally {
            setClosingId(null)
        }
    }

    const filters = ['ALL', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']

    const filteredComplaints = complaints.filter(item =>
        filter === 'ALL' || item.status === filter
    )

    const countFor = status =>
        status === 'ALL'
            ? complaints.length
            : complaints.filter(item => item.status === status).length

    return (
        <div className="mc-page">
            <div className="mc-heading">
                <div>
                    <span className="mc-eyebrow">STUDENT PORTAL / COMPLAINTS</span>
                    <h1>My Complaints</h1>
                    <p>Keep track of your maintenance requests and their progress.</p>
                </div>

                <button
                    className="mc-refresh-btn"
                    onClick={loadComplaints}
                    disabled={loading}
                >
                    <RefreshCw size={17} className={loading ? 'mc-spinning' : ''} />
                    Refresh
                </button>
            </div>

            <div className="mc-summary">
                <div className="mc-summary-icon">
                    <ClipboardList size={23} />
                </div>
                <div>
                    <span>Total complaints submitted</span>
                    <strong>{complaints.length}</strong>
                </div>
            </div>

            {success && <div className="mc-alert mc-success">{success}</div>}
            {error && <div className="mc-alert mc-error">{error}</div>}

            <div className="mc-section-heading">
                <div>
                    <h2>Your requests</h2>
                    <p>View and manage all your submitted complaints.</p>
                </div>
            </div>

            <div className="mc-filters">
                {filters.map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`mc-filter-btn ${filter === status ? 'mc-filter-active' : ''}`}
                    >
                        {status.replace('_', ' ')}
                        <span>{countFor(status)}</span>
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="mc-empty">
                    <RefreshCw size={30} className="mc-spinning" />
                    <h3>Loading complaints...</h3>
                    <p>Please wait while we fetch your requests.</p>
                </div>
            ) : filteredComplaints.length === 0 ? (
                <div className="mc-empty">
                    <div className="mc-empty-icon">
                        <ClipboardList size={34} />
                    </div>
                    <h3>No complaints found</h3>
                    <p>
                        {filter === 'ALL'
                            ? 'You have not submitted any complaints yet.'
                            : `There are no ${filter.toLowerCase().replace('_', ' ')} complaints.`}
                    </p>
                </div>
            ) : (
                <div className="mc-list">
                    {filteredComplaints.map(complaint => (
                        <article className="mc-card" key={complaint._id}>
                            <div className="mc-card-top">
                                <div className="mc-card-title">
                                    <span className="mc-category">{complaint.category}</span>
                                    <h3>{complaint.title}</h3>
                                </div>

                                <span className={`mc-status ${getStatusClass(complaint.status)}`}>
                                    {complaint.status?.replace('_', ' ') || 'PENDING'}
                                </span>
                            </div>

                            <p className="mc-description">{complaint.description}</p>

                            <div className="mc-details">
                                <span><CalendarDays size={15} /> {formatDate(complaint.createdAt)}</span>
                                <span><MapPin size={15} /> Room {complaint.roomNo || 'Not specified'}</span>
                                <span><Clock3 size={15} /> Priority: {complaint.priority || 'Not assigned'}</span>
                            </div>

                            {complaint.status === 'RESOLVED' && (
                                <div className="mc-resolved-row">
                                    <div className="mc-resolved-message">
                                        <CheckCircle2 size={19} />
                                        <span>This complaint has been resolved.</span>
                                    </div>

                                    <button
                                        className="mc-close-btn"
                                        disabled={closingId === complaint._id}
                                        onClick={() => handleClose(complaint._id)}
                                    >
                                        {closingId === complaint._id ? 'Closing...' : 'Close complaint'}
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    )
}
