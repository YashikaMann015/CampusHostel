
import {
    ArrowUpRight,
    Bell,
    ClipboardCheck,
    LayoutDashboard,
    ShieldCheck,
    Users,
    Wrench,
} from 'lucide-react'

const features = [
    {
        icon: ClipboardCheck,
        title: 'Easy complaint filing',
        description:
            'Submit maintenance requests with clear details and keep every issue documented in one place.',
        color: 'blue',
    },
    {
        icon: LayoutDashboard,
        title: 'Live status tracking',
        description:
            'Follow a complaint from submission to assignment, work in progress and resolution.',
        color: 'teal',
    },
    {
        icon: Users,
        title: 'Smart staff assignment',
        description:
            'Help wardens assign maintenance requests to the right staff members.',
        color: 'purple',
    },
    {
        icon: Bell,
        title: 'Timely notifications',
        description:
            'Stay informed when a complaint is assigned, updated or marked as resolved.',
        color: 'orange',
    },
    {
        icon: Wrench,
        title: 'Centralized dashboard',
        description:
            'Give students, staff and wardens a dedicated workspace for their responsibilities.',
        color: 'pink',
    },
    {
        icon: ShieldCheck,
        title: 'Role-based access',
        description:
            'Keep each portal focused on the information and actions relevant to its users.',
        color: 'green',
    },
]

function Features() {
    return (
        <section className="features-section section-pad" id="features">
            <div className="section-heading">
                <span className="section-kicker">
                    BUILT FOR EVERYDAY CAMPUS LIFE
                </span>

                <h2>
                    Everything your hostel needs.
                    <br />
                    <span>All in one place.</span>
                </h2>

                <p>
                    Replace scattered messages and manual follow-ups with a
                    clear, connected maintenance workflow.
                </p>
            </div>

            <div className="features-grid">
                {features.map((feature) => {
                    const Icon = feature.icon

                    return (
                        <article className="feature-card" key={feature.title}>
                            <div className={`feature-icon ${feature.color}`}>
                                <Icon size={21} />
                            </div>

                            <h3>{feature.title}</h3>

                            <p>{feature.description}</p>

                            <span className="feature-arrow">
                                <ArrowUpRight size={17} />
                            </span>
                        </article>
                    )
                })}
            </div>
        </section>
    )
}

export default Features
