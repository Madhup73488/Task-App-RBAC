import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import { ToastProvider } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { getActiveProjectId } from '../utils/storage'

export default function AppLayout() {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoading || !user) return

    const activeProjectId = getActiveProjectId()
    if (!activeProjectId) return

    const shouldRestore = location.pathname === '/' || location.pathname === '/dashboard'
    if (shouldRestore) {
      navigate(`/projects/${activeProjectId}`, { replace: true })
    }
  }, [isLoading, user, location.pathname, navigate])

  const { theme } = useTheme()

  return (
    <ToastProvider>
      <div className={`flex min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-gray-50 text-gray-900'}`}>
        {/* Sidebar — desktop only */}
        <div className="hidden md:flex">
          <Sidebar />
        </div>
        {/* Main content */}
        <main className="flex-1 overflow-auto pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>
      {/* Bottom nav — mobile only */}
      <div className="md:hidden">
        <BottomNav />
      </div>
    </ToastProvider>
  )
}
