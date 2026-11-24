import { useEffect, useState } from 'react'
import {
    ClipboardList,
    RefreshCw,
    MapPin,
    AlertCircle,
    CheckCircle2,
    Play,
    Check
} from 'lucide-react'

import { getMyAssignments, acceptAssignment, startAssignment, completeAssignment } from '../../services/assignmentService'
import { getAssignedComplaints } from '../../services/complaintService'

export default function AssignedComplaints() {
    const [assignments, setAssignments] = useState([])
    const [complaints, setComplaints] = useState([])
    const [loading, setLoading] = useState(true)
    const [actionId, setActionId] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadData() {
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
            setError(err.message || 'Unable to load assignments')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const complaintMap = new Map(
        complaints.map(item => [String(item._id), item])
    )

    async function handleAction(assignment, action) {
        try {
            setActionId(assignment._id)
            setError('')
            setSuccess('')

            if (action === 'accept') {
                await acceptAssignment(assignment._id)
                setSuccess('Assignment accepted successfully.')
            } else if (action === 'start') {
                await startAssignment(assignment._id)
                setSuccess('Work started successfully.')
            } else if (action === 'complete') {
                await completeAssignment(assignment._id)
                setSuccess('Work completed successfully.')
            }

            await loadData()
        } catch (err) {
            setError(err.message || 'Action failed. Please try again.')
        } finally {
            setActionId('')
        }
    }

    if (loading) {
        return <div className="dashboard-loading">Loading your assignments...</div>
    }

    return (
        <div>
            <div className="dashboard-page-heading">
                <div>
                    <p className="dashboard-eyebrow">TASK MANAGEMENT</p>
                    <h1>My Assignments</h1>
                    <p>Accept tasks, update work progress and complete maintenance requests.</p>
                </div>

                <button className="dashboard-refresh" onClick={loadData}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && <div className="dashboard-error"><AlertCircle size={17} />{error}</div>}
            {success && <div className="staff-success-message"><CheckCircle2 size={17} />{success}</div>}

            {assignments.length === 0 ? (
                <div className="dashboard-section-card dashboard-empty">
                    <ClipboardList size={38} />
                    <h3>No assignments found</h3>
                    <p>When a warden assigns you a complaint, it will appear here.</p>
                </div>
            ) : (
                <div className="staff-assignment-list">
                    {assignments.map(assignment => {
                        const complaint = complaintMap.get(String(assignment.complaintId))
                        const busy = actionId === assignment._id

                        return (
                            <article className="dashboard-section-card staff-assignment-card" key={assignment._id}>
                                <div className="staff-assignment-top">
                                    <div>
                                        <p className="dashboard-eyebrow">
                                            {complaint?.category || 'MAINTENANCE'}
                                        </p>
                                        <h2>{complaint?.title || 'Complaint details unavailable'}</h2>
                                    </div>

                                    <span className={`status-pill ${assignment.status.toLowerCase().replace('_', '-')}`}>
                                        {assignment.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <p className="staff-complaint-description">
                                    {complaint?.description || 'No complaint description available.'}
                                </p>

                                <div className="staff-complaint-meta">
                                    <span><MapPin size={15} /> Room {complaint?.roomNo || '—'}</span>
                                    <span><AlertCircle size={15} /> Priority: {complaint?.priority || '—'}</span>
                                    <span>Complaint status: {complaint?.status || '—'}</span>
                                </div>

                                <div className="staff-assignment-footer">
                                    <span className="staff-assigned-date">
                                        Assigned: {assignment.assignedAt
                                            ? new Date(assignment.assignedAt).toLocaleDateString()
                                            : '—'}
                                    </span>

                                    <div className="staff-action-buttons">
                                        {assignment.status === 'ASSIGNED' && (
                                            <button
                                                className="staff-action-button accept"
                                                disabled={busy}
                                                onClick={() => handleAction(assignment, 'accept')}
                                            >
                                                <Check size={16} />
                                                {busy ? 'Please wait...' : 'Accept'}
                                            </button>
                                        )}

                                        {assignment.status === 'ACCEPTED' && (
                                            <button
                                                className="staff-action-button start"
                                                disabled={busy}
                                                onClick={() => handleAction(assignment, 'start')}
                                            >
                                                <Play size={16} />
                                                {busy ? 'Please wait...' : 'Start Work'}
                                            </button>
                                        )}

                                        {assignment.status === 'IN_PROGRESS' && (
                                            <button
                                                className="staff-action-button complete"
                                                disabled={busy}
                                                onClick={() => handleAction(assignment, 'complete')}
                                            >
                                                <CheckCircle2 size={16} />
                                                {busy ? 'Please wait...' : 'Complete Work'}
                                            </button>
                                        )}

                                        {assignment.status === 'COMPLETED' && (
                                            <span className="staff-completed-label">
                                                <CheckCircle2 size={16} /> Work completed
                                            </span>
                                        )}

                                        {assignment.status === 'REJECTED' && (
                                            <span className="staff-rejected-label">
                                                Assignment rejected
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
