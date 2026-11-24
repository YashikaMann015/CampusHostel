
import { useEffect, useState } from 'react'
import {
    RefreshCw, AlertCircle, ClipboardList,
    TrendingUp, Layers, Flag
} from 'lucide-react'
import {
    getAnalyticsOverview,
    getCategoryAnalytics,
    getPriorityAnalytics,
    getMonthlyAnalytics
} from '../../services/analyticsService'

function BarList({ items, labelKey, color }) {
    const maximum = Math.max(...items.map(item => item.count || 0), 1)

    return (
        <div style={{ display: 'grid', gap: 17 }}>
            {items.map(item => (
                <div key={item[labelKey]}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 7,
                        fontSize: 13
                    }}>
                        <strong style={{ color: '#334155' }}>
                            {item[labelKey]?.replaceAll('_', ' ')}
                        </strong>
                        <strong>{item.count}</strong>
                    </div>

                    <div style={{
                        height: 9,
                        borderRadius: 20,
                        background: '#edf1f6',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            width: `${(item.count / maximum) * 100}%`,
                            height: '100%',
                            borderRadius: 20,
                            background: color,
                            transition: 'width .3s'
                        }} />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function Analytics() {
    const [overview, setOverview] = useState(null)
    const [categories, setCategories] = useState([])
    const [priorities, setPriorities] = useState([])
    const [monthly, setMonthly] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadAnalytics() {
        try {
            setLoading(true)
            setError('')

            const [
                overviewResponse,
                categoryResponse,
                priorityResponse,
                monthlyResponse
            ] = await Promise.all([
                getAnalyticsOverview(),
                getCategoryAnalytics(),
                getPriorityAnalytics(),
                getMonthlyAnalytics()
            ])

            setOverview(overviewResponse.overview || {})
            setCategories(categoryResponse.categories || [])
            setPriorities(priorityResponse.priorities || [])
            setMonthly(monthlyResponse.monthlyTrends || [])
        } catch (err) {
            setError(err.message || 'Unable to load analytics.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadAnalytics()
    }, [])

    const stats = [
        {
            label: 'Total complaints',
            value: overview?.totalComplaints,
            icon: ClipboardList
        },
        {
            label: 'Pending',
            value: overview?.pendingComplaints,
            icon: Layers
        },
        {
            label: 'Resolved',
            value: overview?.resolvedComplaints,
            icon: TrendingUp
        },
        {
            label: 'Rejected',
            value: overview?.rejectedComplaints,
            icon: Flag
        }
    ]

    const maxMonthly = Math.max(
        ...monthly.map(item => item.count || 0),
        1
    )

    return (
        <div className="admin-dashboard">
            <div className="admin-page-heading">
                <div>
                    <span className="admin-eyebrow">REPORTS & INSIGHTS</span>
                    <h1>Analytics</h1>
                    <p>
                        Understand complaint patterns and hostel maintenance trends.
                    </p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={loadAnalytics}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh data
                </button>
            </div>

            {error && (
                <div className="admin-error">
                    <AlertCircle size={19} />
                    <div>
                        <strong>Could not load analytics</strong>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            <div className="admin-stats-grid">
                {stats.map(({ label, value, icon: Icon }) => (
                    <div className="admin-stat-card" key={label}>
                        <div className="admin-stat-top">
                            <span className="admin-stat-icon blue">
                                <Icon size={20} />
                            </span>
                        </div>

                        <div className="admin-stat-value">
                            {loading ? '—' : (value ?? 0)}
                        </div>

                        <strong>{label}</strong>
                        <small>Live backend statistics</small>
                    </div>
                ))}
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 20,
                marginTop: 24
            }}>
                <section className="admin-panel" style={{ padding: 22 }}>
                    <div className="admin-panel-heading">
                        <div>
                            <h2>Complaints by category</h2>
                            <p>Which maintenance areas need attention?</p>
                        </div>
                    </div>

                    <div style={{ marginTop: 25 }}>
                        {loading ? 'Loading...' : (
                            <BarList
                                items={categories}
                                labelKey="category"
                                color="#168b91"
                            />
                        )}
                    </div>
                </section>

                <section className="admin-panel" style={{ padding: 22 }}>
                    <div className="admin-panel-heading">
                        <div>
                            <h2>Complaints by priority</h2>
                            <p>Understand the urgency of reported issues.</p>
                        </div>
                    </div>

                    <div style={{ marginTop: 25 }}>
                        {loading ? 'Loading...' : (
                            <BarList
                                items={priorities}
                                labelKey="priority"
                                color="#d18b38"
                            />
                        )}
                    </div>
                </section>
            </div>

            {/* Monthly Complaint Trends */}
            <section className="admin-panel" style={{
                marginTop: 22,
                padding: 22
            }}>
                <div className="admin-panel-heading">
                    <div>
                        <h2>Monthly complaint trends</h2>
                        <p>Number of complaints reported in each month.</p>
                    </div>

                    <span className="admin-panel-total">
                        {monthly.length} months
                    </span>
                </div>

                {loading ? (
                    <p>Loading monthly trends...</p>
                ) : monthly.length === 0 ? (
                    <p style={{
                        color: '#64748b',
                        padding: 20
                    }}>
                        No monthly complaint data available yet.
                    </p>
                ) : (
                    <div style={{
                        display: 'flex',
                        alignItems: 'end',
                        justifyContent: 'center',
                        flexWrap: 'wrap',
                        gap: 24,
                        minHeight: 220,
                        padding: '25px 12px 5px'
                    }}>
                        {monthly.map(item => (
                            <div
                                key={item.month}
                                style={{
                                    flex: '0 0 72px',
                                    width: 72,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 8
                                }}
                            >
                                <strong style={{
                                    fontSize: 12,
                                    color: '#334155'
                                }}>
                                    {item.count}
                                </strong>

                                <div style={{
                                    height: 145,
                                    width: 52,
                                    display: 'flex',
                                    alignItems: 'end',
                                    background: '#f1f5f9',
                                    borderRadius: 8,
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: '100%',
                                        height: `${(item.count / maxMonthly) * 100}%`,
                                        minHeight: item.count > 0 ? 5 : 0,
                                        background: '#168b91',
                                        borderRadius: 8,
                                        transition: 'height .3s'
                                    }} />
                                </div>

                                <span style={{
                                    fontSize: 11,
                                    color: '#64748b',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {item.month}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}
