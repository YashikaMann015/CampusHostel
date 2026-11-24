import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'

function PublicLayout({ children }) {
    return (
        <div className="site-shell">
            <Navbar />
            <main>{children}</main>
            <Footer />
        </div>
    )
}

export default PublicLayout
