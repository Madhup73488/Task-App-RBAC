import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projectService } from '../../services/project.service'
import { Project } from '../../types/project.types'
import PageHeader from '../../components/PageHeader'
import { SkeletonTableRow } from '../../components/Skeleton'
import ConfirmModal from '../../components/ConfirmModal'
import { useToast } from '../../context/ToastContext'

export default function AdminProjectsPage() {
  const { showToast } = useToast()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    projectService.list().then((res) => {
      setProjects(res.data.data)
    }).finally(() => setLoading(false))
  }, [])

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async () => {
    if (!confirmDeleteId) return
    try {
      await projectService.delete(confirmDeleteId)
      setProjects((prev) => prev.filter((p) => p.id !== confirmDeleteId))
      showToast('Project deleted')
    } catch {
      showToast('Failed to delete project', 'error')
    } finally {
      setConfirmDeleteId(null)
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <PageHeader>
        <div className="flex items-center justify-between w-full">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">All Projects</h1>
            <p className="text-sm text-gray-500 mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-56"
          />
        </div>
      </PageHeader>

      <div className="p-4 md:p-6">
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Project</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 animate-pulse">
                {Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} cols={4} />)}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Project</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-gray-400">No projects found</td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <Link
                            to={`/projects/${p.id}`}
                            title={p.name}
                            className="font-medium text-gray-900 hover:text-primary-700 transition-colors truncate block max-w-full"
                          >
                            {p.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{p.description || '—'}</td>
                      <td className="px-5 py-3 text-gray-500">
                        {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="text-red-500 hover:text-red-700 text-xs font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmText="Delete Project"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  )
}
