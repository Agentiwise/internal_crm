import { ScrollArea } from '@/shared/components/ui/scroll-area'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { TicketKanbanCard, type TicketCardData } from './TicketKanbanCard'
import type { TicketStatus } from '@/lib/database.types'

interface TicketKanbanColumnProps {
  status: TicketStatus
  title: string
  tickets: TicketCardData[]
  isLoading?: boolean
  onTicketClick?: (ticketId: string) => void
  onDragStart?: (e: React.DragEvent, ticketId: string) => void
  onDragOver?: (e: React.DragEvent) => void
  onDrop?: (e: React.DragEvent, status: TicketStatus) => void
  isDragOver?: boolean
}

const statusColors: Record<TicketStatus, string> = {
  open: 'bg-blue-500',
  in_progress: 'bg-yellow-500',
  waiting_on_customer: 'bg-purple-500',
  resolved: 'bg-green-500',
  closed: 'bg-gray-500',
}

export function TicketKanbanColumn({
  status,
  title,
  tickets,
  isLoading,
  onTicketClick,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver,
}: TicketKanbanColumnProps) {
  return (
    <section
      className={`flex flex-col bg-muted/50 rounded-lg min-w-[280px] sm:min-w-[300px] max-w-[280px] sm:max-w-[300px] h-full transition-colors ${
        isDragOver ? 'ring-2 ring-primary ring-offset-2 bg-muted' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault()
        onDragOver?.(e)
      }}
      onDrop={(e) => onDrop?.(e, status)}
      aria-labelledby={`column-${status}`}
      role="region"
    >
      <div className="p-3 border-b bg-card/80 backdrop-blur-sm rounded-t-lg sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} aria-hidden="true" />
            <h3 id={`column-${status}`} className="font-semibold text-sm">{title}</h3>
          </div>
          <Badge variant="secondary" className="text-xs" aria-label={`${tickets.length} tickets`}>
            {tickets.length}
          </Badge>
        </div>
      </div>

      <ScrollArea className="flex-1 p-2">
        <div className="space-y-2">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-3 bg-background rounded-lg">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-5 w-full mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))
          ) : tickets.length === 0 ? (
            <div className="text-center py-8 px-4">
              <p className="text-muted-foreground text-sm mb-1">No {title.toLowerCase()} tickets</p>
              {status === 'open' && (
                <p className="text-xs text-muted-foreground">
                  New tickets will appear here
                </p>
              )}
            </div>
          ) : (
            tickets.map((ticket) => (
              <div
                key={ticket.id}
                draggable
                onDragStart={(e) => onDragStart?.(e, ticket.id)}
              >
                <TicketKanbanCard
                  ticket={ticket}
                  onClick={() => onTicketClick?.(ticket.id)}
                />
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </section>
  )
}
