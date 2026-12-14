import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui/Toast'
import ProtectedRoute from './components/layout/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ServicesListPage from './pages/services/ServicesListPage'
import ProjectsListPage from './pages/projects/ProjectsListPage'
import CompanyInfoPage from './pages/company/CompanyInfoPage'
import KeyStatsPage from './pages/company/KeyStatsPage'
import QsePillarsPage from './pages/company/QsePillarsPage'
import HeroImagesPage from './pages/company/HeroImagesPage'
import QuotesListPage from './pages/quotes/QuotesListPage'
import JobsListPage from './pages/careers/JobsListPage'
import ApplicationsListPage from './pages/careers/ApplicationsListPage'
import MessagesPage from './pages/contact/MessagesPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/entreprise" element={<CompanyInfoPage />} />
              <Route path="/entreprise/chiffres-cles" element={<KeyStatsPage />} />
              <Route path="/entreprise/qse" element={<QsePillarsPage />} />
              <Route path="/entreprise/hero" element={<HeroImagesPage />} />
              <Route path="/services" element={<ServicesListPage />} />
              <Route path="/realisations" element={<ProjectsListPage />} />
              <Route path="/devis" element={<QuotesListPage />} />
              <Route path="/carrieres" element={<JobsListPage />} />
              <Route path="/carrieres/candidatures" element={<ApplicationsListPage />} />
              <Route path="/messages" element={<MessagesPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
