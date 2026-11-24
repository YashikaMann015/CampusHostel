import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react'
import DashboardPreview from './DashboardPreview'

function Hero() {
    return (
        <section className="hero-section" id="home">
            <div className="hero-background-shape shape-one" />
            <div className="hero-background-shape shape-two" />

            <div className="hero-content">
                <div className="announcement">
                    <span className="announcement-dot" />
                    A smarter way to manage hostel maintenance
                    <ArrowRight size={14} />
                </div>

                <h1>
                    Hostel issues,
                    <br />
                    <span>handled smarter.</span>
                </h1>

                <p className="hero-description">
                    One connected space for students to raise complaints,
                    staff to manage maintenance, and wardens to keep
                    everything running smoothly.
                </p>

                <div className="hero-actions">
                    <a href="/login" className="primary-button">
                        Explore your portal
                        <ArrowRight size={18} />
                    </a>

                    <a href="#how-it-works" className="secondary-button">
                        See how it works
                        <ArrowUpRight size={17} />
                    </a>
                </div>

                <div className="hero-trust">
                    <div className="trust-icon">
                        <ShieldCheck size={17} />
                    </div>
                    <span>
                        Designed for a more organized hostel experience
                    </span>
                </div>
            </div>

            <div className="hero-visual">
                <DashboardPreview />
            </div>

            <div className="hero-bottom-label">
                <span>01</span>
                <span className="label-line" />
                <span>HOSTEL MANAGEMENT, REIMAGINED</span>
            </div>
        </section>
    )
}

export default Hero
