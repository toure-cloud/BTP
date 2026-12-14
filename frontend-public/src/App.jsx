import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CompanyProvider } from './context/CompanyContext'
import { ToastProvider } from './components/ui/Toast'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <BrowserRouter>
      <CompanyProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </ToastProvider>
      </CompanyProvider>
    </BrowserRouter>
  )
}
