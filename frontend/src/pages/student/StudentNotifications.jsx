import { useEffect, useState } from 'react'
import {
    Bell,
    CheckCheck,
    RefreshCw,
    AlertCircle,
    ClipboardList,
    CheckCircle2
} from 'lucide-react'

import {
    getMyNotifications,
    markNotificationAsRead
} from '../../services/notificationService'

export default function StudentNotifications() {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
    const [actionId, setActionId] = useState('')
    const [error, setError] = useState('')

    async function loadNotifications() {
        try {
            setLoading(true)
            setError('')

            const data = await getMyNotifications()
            setNotifications(data.notifications || [])
        } catch (err) {
            setError(err.message || 'Unable to load notifications')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadNotifications()
    }, [])

    async function handleMarkRead(notificationId) {
        try {
            setActionId(notificationId)
            setError('')

            await markNotificationAsRead(notificationId)

            setNotifications(current =>
                current.map(item =>
                    item._id === notificationId
                        ? { ...item, isRead: true }
                        : item
                )
            )
        } catch (err) {
            setError(err.message || 'Unable to update notification')
        } finally {
            setActionId('')
        }
    }

    const unreadCount = notifications.filter(
        item => !item.isRead
    ).length

    if (loading) {
        return (
            <div className="dashboard-loading">
                Loading notifications...
            </div>
        )
    }

    return (
        <div>
            <div className="dashboard-page-heading">
                <div>
                    <p className="dashboard-eyebrow">
                        UPDATES & ALERTS
                    </p>

                    <h1>Notifications</h1>

                    <p>
                        Stay informed about your complaints,
                        maintenance progress and resolutions.
                    </p>
                </div>

                <button
                    className="dashboard-refresh"
                    onClick={loadNotifications}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="staff-notification-summary">
                <div className="staff-notification-summary-icon">
                    <Bell size={22} />
                </div>

                <div>
                    <strong>
                        {unreadCount} unread notifications
                    </strong>

                    <p>
                        You have {notifications.length} total notifications.
                    </p>
                </div>
            </div>

            {error && (
                <div className="dashboard-error">
                    <AlertCircle size={17} />
                    {error}
                </div>
            )}

            {notifications.length === 0 ? (
                <div className="dashboard-section-card dashboard-empty">
                    <Bell size={38} />

                    <h3>You're all caught up</h3>

                    <p>
                        Updates about your submitted complaints
                        will appear here.
                    </p>
                </div>
            ) : (
                <div className="staff-notification-list">
                    {notifications.map(notification => (
                        <article
                            className={`dashboard-section-card staff-notification-card ${notification.isRead ? '' : 'unread'
                                }`}
                            key={notification._id}
                        >
                            <div className="staff-notification-icon">
                                {notification.type === 'COMPLAINT_RESOLVED'
                                    ? <CheckCircle2 size={20} />
                                    : <ClipboardList size={20} />
                                }
                            </div>

                            <div className="staff-notification-content">
                                <div className="staff-notification-title">
                                    <h3>{notification.title}</h3>

                                    {!notification.isRead && (
                                        <span className="staff-unread-dot" />
                                    )}
                                </div>

                                <p>{notification.message}</p>

                                <span className="staff-notification-date">
                                    {notification.createdAt
                                        ? new Date(
                                            notification.createdAt
                                        ).toLocaleString()
                                        : ''}
                                </span>
                            </div>

                            {!notification.isRead && (
                                <button
                                    className="staff-mark-read"
                                    disabled={actionId === notification._id}
                                    onClick={() =>
                                        handleMarkRead(notification._id)
                                    }
                                >
                                    <CheckCheck size={16} />

                                    {actionId === notification._id
                                        ? 'Saving...'
                                        : 'Mark read'
                                    }
                                </button>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    )
}
