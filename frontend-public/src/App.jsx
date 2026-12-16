import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CompanyProvider } from './context/CompanyContext'
import { ClientAuthProvider } from './context/ClientAuthContext'
import { ToastProvider } from './components/ui/Toast'
import HashScroller from './components/layout/HashScroller'
import HomePage from './pages/HomePage'
import QuotePage from './pages/QuotePage'
import RegisterPage from './pages/RegisterPage'
import LoginClientPage from './pages/LoginClientPage'
import MonDevisPage from './pages/MonDevisPage'
import ServicesPage from './pages/ServicesPage'
import ClientProtectedRoute from './components/layout/ClientProtectedRoute'

export default function App() {
  return (
    <BrowserRouter>
      <CompanyProvider>
        <ClientAuthProvider>
          <ToastProvider>
            <HashScroller />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/metiers" element={<ServicesPage />} />
              <Route path="/inscription" element={<RegisterPage />} />
              <Route path="/connexion" element={<LoginClientPage />} />
              <Route path="/devis" element={<QuotePage />} />
              <Route
                path="/mon-devis"
                element={
                  <ClientProtectedRoute>
                    <MonDevisPage />
                  </ClientProtectedRoute>
                }
              />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </ToastProvider>
        </ClientAuthProvider>
      </CompanyProvider>
    </BrowserRouter>
  )
}
