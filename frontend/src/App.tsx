import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from '@/store'
import { AppLayout } from '@/components/layout/AppLayout'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import LandingPage from '@/pages/LandingPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ConsumerListPage from '@/pages/consumers/ConsumerListPage'
import ConsumerFormPage from '@/pages/consumers/ConsumerFormPage'
import ConsumerDetailPage from '@/pages/consumers/ConsumerDetailPage'
import BillingPage from '@/pages/billing/BillingPage'
import GenerateBillPage from '@/pages/billing/GenerateBillPage'
import MeterReadingPage from '@/pages/meter-reading/MeterReadingPage'
import ComplaintsPage from '@/pages/complaints/ComplaintsPage'
import PaymentsPage from '@/pages/payments/PaymentsPage'
import EmployeesPage from '@/pages/employees/EmployeesPage'
import InventoryPage from '@/pages/inventory/InventoryPage'
import GISPage from '@/pages/gis/GISPage'
import ReportsPage from '@/pages/reports/ReportsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/consumers" element={<ConsumerListPage />} />
            <Route path="/consumers/new" element={<ConsumerFormPage />} />
            <Route path="/consumers/:id" element={<ConsumerDetailPage />} />
            <Route path="/consumers/:id/edit" element={<ConsumerFormPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/billing/generate" element={<GenerateBillPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/meter-reading" element={<MeterReadingPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/gis" element={<GISPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  )
}
