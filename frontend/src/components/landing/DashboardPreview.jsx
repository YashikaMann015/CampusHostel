import {
    Bell,
    CheckCircle2,
    Clock3,
    FileText,
    LayoutDashboard,
    Users,
    Wrench,
    Zap,
} from 'lucide-react'

function DashboardPreview() {
    return (
        <div className="dashboard-wrap">
            <div className="dashboard-glow" />

            <div className="dashboard-window">
                <div className="window-topbar">
                    <div className="window-brand">
                        <span className="mini-brand-icon">
                            <Zap size={15} />
                        </span>
                        CampusHostel
                    </div>

                    <div className="window-actions">
                        <span className="window-dot" />
                        <span className="window-dot" />
                        <span className="window-dot" />
                    </div>
                </div>

                <div className="preview-content">
                    <aside className="preview-sidebar">
                        <div className="sidebar-mark">
                            <LayoutDashboard size={17} />
                        </div>
                        <div className="sidebar-mark active">
                            <FileText size={17} />
                        </div>
                        <div className="sidebar-mark">
                            <Users size={17} />
                        </div>
                        <div className="sidebar-mark">
                            <Bell size={17} />
                        </div>
                        <div className="sidebar-bottom">
                            <CheckCircle2 size={17} />
                        </div>
                    </aside>

                    <div className="preview-main">
                        <div className="preview-heading">
                            <div>
                                <span className="eyebrow">OVERVIEW</span>
                                <h3>Maintenance dashboard</h3>
                                <p>Your complaint workspace at a glance</p>
                            </div>
                            <div className="preview-avatar">CH</div>
                        </div>

                        <div className="preview-stats">
                            <div className="preview-stat">
                                <span className="stat-icon stat-blue">
                                    <FileText size={15} />
                                </span>
                                <span className="stat-label">Total requests</span>
                                <strong>—</strong>
                                <small>Complaint overview</small>
                            </div>

                            <div className="preview-stat">
                                <span className="stat-icon stat-orange">
                                    <Clock3 size={15} />
                                </span>
                                <span className="stat-label">In progress</span>
                                <strong>—</strong>
                                <small>Work being handled</small>
                            </div>

                            <div className="preview-stat">
                                <span className="stat-icon stat-green">
                                    <CheckCircle2 size={15} />
                                </span>
                                <span className="stat-label">Resolved</span>
                                <strong>—</strong>
                                <small>Completed requests</small>
                            </div>
                        </div>

                        <div className="preview-lower">
                            <div className="preview-panel request-panel">
                                <div className="panel-heading">
                                    <strong>Recent complaints</strong>
                                    <span>Illustrative preview</span>
                                </div>

                                <div className="request-row">
                                    <span className="request-symbol blue-symbol">
                                        <Zap size={14} />
                                    </span>
                                    <div className="request-info">
                                        <strong>Electrical issue</strong>
                                        <small>Room maintenance</small>
                                    </div>
                                    <span className="status-pill pending">Pending</span>
                                </div>

                                <div className="request-row">
                                    <span className="request-symbol teal-symbol">
                                        <Wrench size={14} />
                                    </span>
                                    <div className="request-info">
                                        <strong>Plumbing request</strong>
                                        <small>Water supply</small>
                                    </div>
                                    <span className="status-pill progress">In progress</span>
                                </div>

                                <div className="request-row">
                                    <span className="request-symbol green-symbol">
                                        <CheckCircle2 size={14} />
                                    </span>
                                    <div className="request-info">
                                        <strong>Furniture repair</strong>
                                        <small>Room maintenance</small>
                                    </div>
                                    <span className="status-pill resolved">Resolved</span>
                                </div>
                            </div>

                            <div className="preview-panel activity-panel">
                                <div className="panel-heading">
                                    <strong>Workflow</strong>
                                    <Bell size={15} />
                                </div>

                                <div className="workflow-line">
                                    <span className="workflow-node done">
                                        <CheckCircle2 size={12} />
                                    </span>
                                    <div>
                                        <strong>Submitted</strong>
                                        <small>Request received</small>
                                    </div>
                                </div>

                                <div className="workflow-line">
                                    <span className="workflow-node done">
                                        <CheckCircle2 size={12} />
                                    </span>
                                    <div>
                                        <strong>Assigned</strong>
                                        <small>Staff notified</small>
                                    </div>
                                </div>

                                <div className="workflow-line">
                                    <span className="workflow-node current">
                                        <Clock3 size={12} />
                                    </span>
                                    <div>
                                        <strong>In progress</strong>
                                        <small>Work underway</small>
                                    </div>
                                </div>

                                <div className="workflow-line last">
                                    <span className="workflow-node">
                                        <CheckCircle2 size={12} />
                                    </span>
                                    <div>
                                        <strong>Resolved</strong>
                                        <small>Ready for review</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="floating-note note-top">
                <span className="floating-icon">
                    <Bell size={16} />
                </span>
                <div>
                    <strong>Stay updated</strong>
                    <small>Every step, one place</small>
                </div>
            </div>

            <div className="floating-note note-bottom">
                <span className="floating-icon success-icon">
                    <CheckCircle2 size={17} />
                </span>
                <div>
                    <strong>Clear workflow</strong>
                    <small>From issue to resolution</small>
                </div>
            </div>
        </div>
    )
}

export default DashboardPreview
