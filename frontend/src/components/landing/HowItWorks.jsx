import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    MessageSquareText,
    Users,
    Wrench,
} from 'lucide-react'

const steps = [
    {
        number: '01',
        title: 'Raise a complaint',
        description:
            'Students submit a maintenance request with the issue details.',
        icon: MessageSquareText,
    },
    {
        number: '02',
        title: 'Get assigned',
        description:
            'The warden reviews the request and assigns a staff member.',
        icon: Users,
    },
    {
        number: '03',
        title: 'Track progress',
        description:
            'Staff work on the issue and update its status along the way.',
        icon: Wrench,
    },
    {
        number: '04',
        title: 'Resolve & close',
        description:
            'The student reviews the resolution and closes the complaint.',
        icon: CheckCircle2,
    },
]

function HowItWorks() {
    return (
        <section className="workflow-section section-pad" id="how-it-works">
            <div className="workflow-intro">
                <span className="section-kicker">SIMPLE BY DESIGN</span>

                <h2>
                    From complaint
                    <br />
                    to <span>resolution.</span>
                </h2>

                <p>
                    Every request follows a clear journey, so everyone knows
                    what needs attention and what happens next.
                </p>

                <a href="#portals" className="text-link">
                    Find your workspace
                    <ArrowRight size={17} />
                </a>
            </div>

            <div className="steps-list">
                {steps.map((step) => {
                    const Icon = step.icon

                    return (
                        <article className="step-item" key={step.number}>
                            <div className="step-number">{step.number}</div>

                            <div className="step-icon">
                                <Icon size={20} />
                            </div>

                            <div className="step-copy">
                                <h3>{step.title}</h3>
                                <p>{step.description}</p>
                            </div>

                            <ArrowUpRight className="step-arrow" size={18} />
                        </article>
                    )
                })}
            </div>
        </section>
    )
}

export default HowItWorks
