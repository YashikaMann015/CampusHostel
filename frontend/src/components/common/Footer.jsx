import { ArrowUpRight, Zap } from 'lucide-react'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <a href="#home" className="brand footer-brand">
            <span className="brand-icon">
              <Zap size={20} fill="currentColor" />
            </span>

            <span>
              Campus<span className="brand-light">Hostel</span>
            </span>
          </a>

          <p>
            A connected platform for organized hostel maintenance,
            transparent complaint tracking and smoother campus living.
          </p>
        </div>

        <div className="footer-links-column">
          <h4>Explore</h4>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#portals">User portals</a>
        </div>

        <div className="footer-links-column">
          <h4>Get started</h4>
          <a href="/login">
            Sign in <ArrowUpRight size={13} />
          </a>
          <a href="#portals">Student portal</a>
          <a href="#portals">Staff workspace</a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} CampusHostel. All rights reserved.</span>
        <span>Built for better campus living.</span>
      </div>
    </footer>
  )
}

export default Footer
