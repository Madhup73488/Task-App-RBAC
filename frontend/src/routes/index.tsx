import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'
import AppLayout from '../layouts/AppLayout'
import AuthLayout from '../layouts/AuthLayout'

// Auth pages
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

// App pages
import DashboardPage from '../pages/DashboardPage'
import ProjectsPage from '../pages/projects/ProjectsPage'
import ProjectDetailPage from '../pages/projects/ProjectDetailPage'
import TicketDetailPage from '../pages/tickets/TicketDetailPage'
import MyTicketsPage from '../pages/tickets/MyTicketsPage'
import InviteAcceptPage from '../pages/invitations/InviteAcceptPage'

// Admin pages
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminProjectsPage from '../pages/admin/AdminProjectsPage'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
          {/* Guest only routes */}
          <Route element={<GuestRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
            </Route>
          </Route>

          {/* Invitation accept — accessible to both guests and logged-in users */}
          <Route element={<AuthLayout />}>
            <Route path="/invitations/accept" element={<InviteAcceptPage />} />
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/tickets" element={<MyTicketsPage />} />
              <Route path="/tickets/:id" element={<TicketDetailPage />} />
            </Route>
          </Route>

          {/* Admin only routes */}
          <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/projects" element={<AdminProjectsPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
  )
}
