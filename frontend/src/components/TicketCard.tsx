import { Link } from 'react-router-dom'
import { Ticket } from '../types/ticket.types'
import { StatusBadge, PriorityBadge } from './Badge'

interface TicketCardProps {
  ticket: Ticket
}

const typeColor: Record<string, string> = {
  BUG: 'bg-red-100 text-red-700',
  TASK: 'bg-blue-100 text-blue-700',
  FEATURE: 'bg-green-100 text-green-700',
}

export default function TicketCard({ ticket }: TicketCardProps) {
  return (
    <Link
      to={`/tickets/${ticket.id}`}
      className="block bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-primary-300 transition-all group"
    >
      <div className="flex items-start gap-2 mb-2">
        {ticket.ticket_type_name && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${typeColor[ticket.ticket_type_name] ?? 'bg-gray-100 text-gray-600'}`}>
            {ticket.ticket_type_name}
          </span>
        )}
        <p className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-700 transition-colors">
          {ticket.title}
        </p>
      </div>
      {ticket.description && (
        <p className="text-xs text-gray-400 line-clamp-2 mb-3">{ticket.description}</p>
      )}
      <div className="flex items-center gap-2 flex-wrap">
        <PriorityBadge priority={ticket.priority} />
        <StatusBadge status={ticket.status} />
        {ticket.due_date && (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              new Date(ticket.due_date) < new Date()
                ? 'bg-red-100 text-red-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            Due {new Date(ticket.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </Link>
  )
}
