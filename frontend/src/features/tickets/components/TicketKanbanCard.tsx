import { useMemo } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Card, CardContent, CardHeader } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/components/ui/tooltip'
import { Building2, GripVertical, Clock } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import type { TicketStatus, TicketPriority } from '@/lib/database.types'

export interface TicketCardData {
  id: string
  ticket_number: string
  subject: string
  description: string | null
  status: TicketStatus
  priority: TicketPriority
  category: string | null
  created_at: string
  updated_at: string
  merchant_id: string
  merchants?: { merchant_name: string } | null
  assigned_user?: { full_name: string } | null
}

interface TicketKanbanCardProps {
  ticket: TicketCardData
  isDragging?: boolean
  onClick?: () => void
}

const priorityConfig: Record<TicketPriority, { variant: 'default' | 'secondary' | 'destructive' | 'warning' | 'outline'; label: string }> = {
  low: { variant: 'outline', label: 'Low' },
  medium: { variant: 'secondary', label: 'Medium' },
  high: { variant: 'warning', label: 'High' },
  urgent: { variant: 'destructive', label: 'Urgent' },
}

export function TicketKanbanCard({ ticket, isDragging, onClick }: TicketKanbanCardProps) {
  const priority = priorityConfig[ticket.priority] || priorityConfig.medium

  const timeAgo = useMemo(() => {
    return formatDistanceToNow(new Date(ticket.created_at), { addSuffix: true })
  }, [ticket.created_at])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md hover:border-primary/50
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
        isDragging ? 'shadow-lg ring-2 ring-primary rotate-2 opacity-90' : ''
      }`}
      onClick={onClick}
      tabIndex={0}
      role="button"
      aria-label={`Ticket ${ticket.ticket_number}: ${ticket.subject}`}
      onKeyDown={handleKeyDown}
    >
      <CardHeader className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0 cursor-grab" aria-label="Drag to move ticket" />
            <span className="font-mono text-xs text-muted-foreground flex-shrink-0">
              {ticket.ticket_number}
            </span>
          </div>
          <Badge variant={priority.variant} className="text-xs flex-shrink-0">
            {priority.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-4">
        <h4 className="font-medium text-sm line-clamp-2 leading-snug">
          {ticket.subject}
        </h4>

        {ticket.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {ticket.description}
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 min-w-0">
            <Building2 className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">
              {ticket.merchants?.merchant_name || 'Unknown'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{timeAgo}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                Created {timeAgo}
              </TooltipContent>
            </Tooltip>

            {ticket.assigned_user ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(ticket.assigned_user.full_name)}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  Assigned to {ticket.assigned_user.full_name}
                </TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="text-[10px] bg-muted">
                      ?
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  Unassigned
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        {ticket.category && (
          <Badge variant="outline" className="text-xs">
            {ticket.category}
          </Badge>
        )}
      </CardContent>
    </Card>
  )
}
