import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth, RequireRole } from './auth/guards'
import { AppShell } from './components/AppShell'
import { ToastProvider } from './components/ui'
import { DataProvider } from './data/store'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import RecordForm from './pages/RecordForm'
import DispatchNote from './pages/DispatchNote'
import Reports from './pages/Reports'
import Clients from './pages/Clients'
import AdminUsers from './pages/AdminUsers'

export default function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/dispatch/:id" element={<DispatchNote />} />
                <Route element={<RequireRole roles={['admin', 'officer']} />}>
                  <Route path="/records/new" element={<RecordForm />} />
                  <Route path="/records/:id/edit" element={<RecordForm />} />
                  <Route path="/clients" element={<Clients />} />
                </Route>
                <Route element={<RequireRole roles={['admin']} />}>
                  <Route path="/admin/users" element={<AdminUsers />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </DataProvider>
  )
}
