import PublicLayout from '../layouts/PublicLayout'

import Hero from '../components/landing/Hero'
import Features from '../components/landing/Features'
import HowItWorks from '../components/landing/HowItWorks'
import PortalCards from '../components/landing/PortalCards'
import ClosingCTA from '../components/landing/ClosingCTA'

import '../styles/landing.css'

function Home() {
    return (
        <PublicLayout>
            <Hero />
            <Features />
            <HowItWorks />
            <PortalCards />
            <ClosingCTA />
        </PublicLayout>
    )
}

export default Home
