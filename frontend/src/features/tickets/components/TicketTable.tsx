import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatRelativeTime } from '@/lib/utils'

interface TicketTableProps {
  tickets: any[] | undefined
  isLoading: boolean
  onTicketClick: (ticketId: string) => void
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'destructive' | 'warning'> = {
  open: 'default',
  in_progress: 'warning',
  waiting_on_merchant: 'secondary',
  resolved: 'success',
  closed: 'secondary',
}

const priorityVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'warning'> = {
  low: 'secondary',
  medium: 'default',
  high: 'warning',
  urgent: 'destructive',
}

export function TicketTable({ tickets, isLoading, onTicketClick }: TicketTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No tickets found.
      </div>
    )
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticket</TableHead>
            <TableHead>Merchant</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onTicketClick(ticket.id)}
            >
              <TableCell>
                <div>
                  <span className="font-mono text-sm text-muted-foreground">
                    {ticket.ticket_number}
                  </span>
                  <div className="font-medium mt-0.5">{ticket.subject}</div>
                </div>
              </TableCell>
              <TableCell>
                {(ticket.merchants as any)?.merchant_name || '-'}
              </TableCell>
              <TableCell>
                <Badge variant={priorityVariants[ticket.priority] || 'secondary'}>
                  {ticket.priority}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={statusVariants[ticket.status] || 'secondary'}>
                  {ticket.status.replace(/_/g, ' ')}
                </Badge>
              </TableCell>
              <TableCell>
                {(ticket.assigned_user as any)?.full_name || (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatRelativeTime(ticket.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
