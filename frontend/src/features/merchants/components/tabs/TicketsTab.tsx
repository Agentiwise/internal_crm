import { useState } from 'react'
import { useMerchantTickets } from '../../hooks/useMerchants'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatDateTime } from '@/lib/utils'
import { Ticket, Plus } from 'lucide-react'

interface TicketsTabProps {
  merchantId: string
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

export function TicketsTab({ merchantId }: TicketsTabProps) {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMerchantTickets(merchantId, page)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    )
  }

  const tickets = (data as any)?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Support Tickets</h3>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Create Ticket
        </Button>
      </div>

      {tickets.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Ticket className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No tickets found for this merchant.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket: any) => (
            <Card key={ticket.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-muted-foreground">
                        {ticket.ticket_number}
                      </span>
                      <Badge variant={priorityVariants[ticket.priority] || 'secondary'}>
                        {ticket.priority}
                      </Badge>
                      <Badge variant={statusVariants[ticket.status] || 'secondary'}>
                        {ticket.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <h4 className="font-medium mt-1">{ticket.subject}</h4>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {ticket.description}
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{formatDateTime(ticket.created_at)}</p>
                    {ticket.assigned_to_name && (
                      <p className="mt-1">Assigned: {ticket.assigned_to_name}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {(data as any)?.total_pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= (data as any).total_pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
