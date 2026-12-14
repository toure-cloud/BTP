import { useState } from 'react'
import TopBar from '../components/layout/TopBar'
import Header from '../components/layout/Header'
import Hero from '../components/home/Hero'
import KeyStats from '../components/home/KeyStats'
import ServicesSection from '../components/services/ServicesSection'
import ProjectsSection from '../components/projects/ProjectsSection'
import CompanySection from '../components/company/CompanySection'
import QuoteSection from '../components/quote/QuoteSection'
import ContactSection from '../components/contact/ContactSection'
import CareersSection from '../components/careers/CareersSection'
import Footer from '../components/layout/Footer'
import WhatsAppButton from '../components/layout/WhatsAppButton'

export default function HomePage() {
  const [preselectedNature, setPreselectedNature] = useState(null)

  const handleSelectNature = (title) => {
    setPreselectedNature(title)
    setTimeout(() => document.getElementById('devis')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <div className="bg-slate-50 text-slate-800 antialiased selection:bg-amber-500 selection:text-navy-900">
      <TopBar />
      <Header />
      <main>
        <Hero />
        <KeyStats />
        <ServicesSection onSelectNature={handleSelectNature} />
        <ProjectsSection />
        <CompanySection />
        <QuoteSection preselectedNature={preselectedNature} setPreselectedNature={setPreselectedNature} />
        <CareersSection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
