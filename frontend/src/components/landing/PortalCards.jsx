import {
    ArrowUpRight,
    GraduationCap,
    LayoutDashboard,
    ShieldCheck,
    Wrench,
} from 'lucide-react'

const portals = [
    {
        icon: GraduationCap,
        title: 'Student Portal',
        description:
            'Raise complaints, track updates and stay informed about your requests.',
        label: 'For residents',
        color: 'student',
    },
    {
        icon: Wrench,
        title: 'Staff Workspace',
        description:
            'View assigned tasks, manage ongoing work and update complaint progress.',
        label: 'For maintenance teams',
        color: 'staff',
    },
    {
        icon: LayoutDashboard,
        title: 'Warden & Admin',
        description:
            'Manage complaints, assign staff and monitor hostel maintenance activity.',
        label: 'For management',
        color: 'admin',
    },
]

function PortalCards() {
    return (
        <section className="portals-section section-pad" id="portals">
            <div className="section-heading">
                <span className="section-kicker">
                    ONE PLATFORM, THREE WORKSPACES
                </span>

                <h2>
                    Made for your <span>role.</span>
                </h2>

                <p>
                    Each user gets a dedicated workspace designed around
                    what they need to do.
                </p>
            </div>

            <div className="portal-grid">
                {portals.map((portal) => {
                    const Icon = portal.icon

                    return (
                        <article
                            className={`portal-card ${portal.color}`}
                            key={portal.title}
                        >
                            <div className="portal-card-top">
                                <div className="portal-icon">
                                    <Icon size={23} />
                                </div>

                                <span className="portal-label">{portal.label}</span>
                            </div>

                            <h3>{portal.title}</h3>

                            <p>{portal.description}</p>

                            <div className="portal-card-bottom">
                                <span>Dedicated workspace</span>
                                <ArrowUpRight size={19} />
                            </div>
                        </article>
                    )
                })}
            </div>

            <p className="portal-note">
                <ShieldCheck size={16} />
                Role-based sign-in and dashboards are available through
                their respective user portals.
            </p>
        </section>
    )
}

export default PortalCards
