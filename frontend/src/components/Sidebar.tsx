import { NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { projectService } from '../services/project.service'
import { Project } from '../types'

const adminItems = [
  { to: '/admin/users', label: 'Users', icon: '◎' },
  { to: '/admin/projects', label: 'All Projects', icon: '◻' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsOpen, setProjectsOpen] = useState(true)

  useEffect(() => {
    projectService.list().then((res) => setProjects(res.data.data)).catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/auth/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200 shrink-0">
        <span className="text-lg font-bold text-primary-600">PMS</span>
        <span className="ml-2 text-sm text-gray-500 font-medium">Project Manager</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          <span className="text-base">▣</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/tickets"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-100'
            }`
          }
        >
          <span className="text-base">◈</span>
          My Tickets
        </NavLink>

        {/* Projects accordion */}
        <div>
          <button
            onClick={() => setProjectsOpen((o) => !o)}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-base">◫</span>
              Projects
            </div>
            <svg
              className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${projectsOpen ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {projectsOpen && (
            <div className="ml-3 mt-0.5 pl-3 border-l border-gray-200 space-y-0.5">
              <NavLink
                to="/projects"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`
                }
              >
                All Projects
              </NavLink>
              {projects.map((p) => (
                <NavLink
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className={({ isActive }) =>
                    `flex items-center px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                    }`
                  }
                >
                  <span className="truncate" title={p.name}>{p.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {user?.role === 'super_admin' && (
          <>
            <div className="pt-4 pb-1 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Admin
            </div>
            {adminItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User info */}
      <div className="border-t border-gray-200 p-4 shrink-0 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400 capitalize">{user?.role.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="space-y-2">
          <button
            onClick={toggleTheme}
            className="w-full text-left text-sm text-gray-500 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          </button>
          <button
            onClick={handleLogout}
            className="w-full text-left text-sm text-gray-500 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white px-2 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  )
}
