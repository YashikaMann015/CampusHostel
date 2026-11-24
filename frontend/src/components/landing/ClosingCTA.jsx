import { ArrowRight, ShieldCheck } from 'lucide-react'

function ClosingCTA() {
    return (
        <section className="closing-section">
            <div className="closing-content">
                <span className="closing-kicker">
                    A BETTER HOSTEL EXPERIENCE STARTS HERE
                </span>

                <h2>
                    Less confusion.
                    <br />
                    More <span>resolution.</span>
                </h2>

                <p>
                    Bring students, maintenance staff and hostel management
                    together through one connected platform.
                </p>

                <a href="/login" className="closing-button">
                    Access your portal <ArrowRight size={18} />
                </a>

                <div className="closing-trust">
                    <ShieldCheck size={16} />
                    One platform. Dedicated role-based workspaces.
                </div>
            </div>

            <div className="closing-decoration decoration-one" />
            <div className="closing-decoration decoration-two" />
        </section>
    )
}

export default ClosingCTA
