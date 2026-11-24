import { useState } from 'react'
import { ArrowUpRight, Menu, X, Zap } from 'lucide-react'

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false)

    const closeMenu = () => setMenuOpen(false)

    return (
        <header className="navbar">
            <div className="navbar-container">
                <a href="#home" className="brand" onClick={closeMenu}>
                    <span className="brand-icon">
                        <Zap size={21} fill="currentColor" />
                    </span>

                    <span>
                        Campus<span className="brand-light">Hostel</span>
                    </span>
                </a>

                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>

                <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
                    <a href="#features" onClick={closeMenu}>
                        Features
                    </a>

                    <a href="#how-it-works" onClick={closeMenu}>
                        How it works
                    </a>

                    <a href="#portals" onClick={closeMenu}>
                        Portals
                    </a>

                    <a href="/login" className="nav-cta" onClick={closeMenu}>
                        Sign in <ArrowUpRight size={16} />
                    </a>
                </nav>
            </div>
        </header>
    )
}

export default Navbar
