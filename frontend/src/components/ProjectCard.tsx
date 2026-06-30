import { Link } from 'react-router-dom'
import { Project } from '../types/project.types'

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const initials = project.name.slice(0, 2).toUpperCase()

  return (
    <Link
      to={`/projects/${project.id}`}
      className="block bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-primary-300 transition-all group"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold shrink-0 group-hover:bg-primary-200 transition-colors">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 title={project.name} className="font-semibold text-gray-900 truncate group-hover:text-primary-700 transition-colors">
            {project.name}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Manager assigned</p>
        </div>
      </div>
      <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem]">
        {project.description || 'No description provided.'}
      </p>
      <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
        <span>
          Created {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>
    </Link>
  )
}
