import { Link } from 'react-router-dom'

type EmptyStateProps = {
  title: string
  description: string
  actionLabel?: string
  actionLink?: string
  actionOnClick?: () => void
  footerText?: string
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionLink,
  actionOnClick,
  footerText,
}: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 px-8 py-16 text-center">
      <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-white shadow-sm">
        <svg
          viewBox="0 0 80 80"
          className="h-16 w-16 text-primary-600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="12" y="24" width="56" height="36" rx="10" fill="currentColor" opacity="0.12" />
          <path d="M20 24h16l4 6h20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 54h40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 34h28" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 42h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-2">{title}</h2>
      <p className="max-w-xl mx-auto text-sm text-gray-500 mb-6">{description}</p>

      {actionLabel && (actionLink ? (
        <Link
          to={actionLink}
          className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
        >
          {actionLabel}
        </Link>
      ) : (
        <button
          type="button"
          onClick={actionOnClick}
          className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700"
        >
          {actionLabel}
        </button>
      ))}

      {footerText && <p className="text-sm text-gray-400 mt-4">{footerText}</p>}
    </div>
  )
}
