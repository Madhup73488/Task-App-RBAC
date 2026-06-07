import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function IconDashboard({ active }: { active: boolean }) {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )
}

function IconProjects({ active }: { active: boolean }) {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4.586a1 1 0 01.707.293L12 7h7a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    </svg>
  )
}

function IconTickets({ active }: { active: boolean }) {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  )
}

function IconAccount({ active }: { active: boolean }) {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.7} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}

export default function BottomNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [accountOpen, setAccountOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/auth/login')
    setAccountOpen(false)
  }

  const tabClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-1 flex-1 py-2 transition-colors ${
      active ? 'text-primary-600' : 'text-gray-400'
    }`

  const labelClass = (active: boolean) =>
    `text-[10px] font-semibold tracking-wide ${active ? 'text-primary-600' : 'text-gray-400'}`

  const isAccount = accountOpen

  return (
    <>
      {/* Backdrop */}
      {accountOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setAccountOpen(false)}
        />
      )}

      {/* Account sheet */}
      <div
        className={`fixed left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl transition-all duration-300 ease-out ${
          accountOpen ? 'bottom-0' : '-bottom-full'
        }`}
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 4rem)' }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-9 h-1 bg-gray-300 rounded-full" />
        </div>

        <div className="px-5 pt-2 pb-4 space-y-5">
          {/* User info */}
          <div className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3">
            <div className="w-11 h-11 rounded-full bg-primary-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>

          {user?.role === 'super_admin' && (
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 mb-2">Admin</p>
              {[
                { to: '/admin/users', label: '👥  Users' },
                { to: '/admin/projects', label: '📋  All Projects' },
              ].map((item) => (
                <button
                  key={item.to}
                  onClick={() => { navigate(item.to); setAccountOpen(false) }}
                  className="w-full text-left px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-200 rounded-xl transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full py-3 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 active:bg-red-200 rounded-2xl transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 flex items-stretch"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)', minHeight: '60px' }}
      >
        {/* Dashboard */}
        <NavLink to="/dashboard" className={({ isActive }) => tabClass(isActive)}>
          {({ isActive }) => (
            <>
              <IconDashboard active={isActive} />
              <span className={labelClass(isActive)}>Home</span>
            </>
          )}
        </NavLink>

        {/* Projects */}
        <NavLink to="/projects" className={({ isActive }) => tabClass(isActive)}>
          {({ isActive }) => (
            <>
              <IconProjects active={isActive} />
              <span className={labelClass(isActive)}>Projects</span>
            </>
          )}
        </NavLink>

        {/* Tickets */}
        <NavLink to="/tickets" className={({ isActive }) => tabClass(isActive)}>
          {({ isActive }) => (
            <>
              <IconTickets active={isActive} />
              <span className={labelClass(isActive)}>Tickets</span>
            </>
          )}
        </NavLink>

        {/* Account */}
        <button
          onClick={() => setAccountOpen((o) => !o)}
          className={tabClass(isAccount)}
        >
          <IconAccount active={isAccount} />
          <span className={labelClass(isAccount)}>Account</span>
        </button>
      </nav>
    </>
  )
}
