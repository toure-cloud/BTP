import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Hero from '../components/home/Hero'
import KeyStats from '../components/home/KeyStats'
import ServicesSection from '../components/services/ServicesSection'
import ProjectsSection from '../components/projects/ProjectsSection'
import CompanySection from '../components/company/CompanySection'
import QuoteCTA from '../components/home/QuoteCTA'
import ContactSection from '../components/contact/ContactSection'
import CareersSection from '../components/careers/CareersSection'
import Footer from '../components/layout/Footer'
import WhatsAppButton from '../components/layout/WhatsAppButton'
import SocialFloat from '../components/layout/SocialFloat'

export default function HomePage() {
  return (
    <div className="bg-slate-50 text-slate-800 antialiased selection:bg-amber-500 selection:text-navy-900">
      <TopBar />
      <Header />
      <main>
        <Hero />
        <KeyStats />
        <ServicesSection />
        <ProjectsSection />
        <CompanySection />
        <QuoteCTA />
        <CareersSection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
      <SocialFloat />
    </div>
  )
}
