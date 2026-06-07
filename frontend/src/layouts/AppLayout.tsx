import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import BottomNav from '../components/BottomNav'
import { ToastProvider } from '../context/ToastContext'

export default function AppLayout() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-gray-50">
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
