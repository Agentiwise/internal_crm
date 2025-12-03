import { useNavigate } from 'react-router-dom'
import { useTicket, useTicketComments } from '../hooks/useTickets'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Separator } from '@/shared/components/ui/separator'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Textarea } from '@/shared/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { formatDateTime, getInitials } from '@/lib/utils'
import { Building2, User, Clock, ExternalLink, Send } from 'lucide-react'
import { useState } from 'react'

interface TicketDetailSheetProps {
  ticketId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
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

export function TicketDetailSheet({ ticketId, open, onOpenChange }: TicketDetailSheetProps) {
  const navigate = useNavigate()
  const { data: ticket, isLoading } = useTicket(ticketId || undefined)
  const { data: comments } = useTicketComments(ticketId || undefined)
  const [newComment, setNewComment] = useState('')

  const handleGoToMerchant = () => {
    if (ticket?.merchant_id) {
      onOpenChange(false)
      navigate(`/merchants/${ticket.merchant_id}`)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : ticket ? (
          <>
            <SheetHeader className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-sm text-muted-foreground">
                    {ticket.ticket_number}
                  </span>
                  <SheetTitle className="text-xl mt-1">{ticket.subject}</SheetTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={priorityVariants[ticket.priority] || 'secondary'}>
                    {ticket.priority}
                  </Badge>
                  <Badge variant={statusVariants[ticket.status] || 'secondary'}>
                    {ticket.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              </div>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              {/* Meta Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  <span>Merchant:</span>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-sm"
                    onClick={handleGoToMerchant}
                  >
                    {(ticket.merchants as any)?.merchant_name}
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Assigned:</span>
                  <span className="text-foreground">
                    {(ticket.assigned_user as any)?.full_name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Created:</span>
                  <span className="text-foreground">
                    {formatDateTime(ticket.created_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Created by:</span>
                  <span className="text-foreground">
                    {(ticket.created_user as any)?.full_name}
                  </span>
                </div>
              </div>

              <Separator />

              {/* Description */}
              <div>
                <h4 className="text-sm font-medium mb-2">Description</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {ticket.description || 'No description provided.'}
                </p>
              </div>

              <Separator />

              {/* Comments / Activity */}
              <div>
                <h4 className="text-sm font-medium mb-4">Activity</h4>
                <div className="space-y-4">
                  {comments && comments.length > 0 ? (
                    comments.map((comment: any) => (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials((comment.users as any)?.full_name || 'U')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {(comment.users as any)?.full_name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(comment.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {comment.body}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No activity yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Add Comment */}
              <div className="pt-4 border-t">
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
                <div className="flex justify-end mt-2">
                  <Button size="sm" disabled={!newComment.trim()}>
                    <Send className="mr-2 h-4 w-4" />
                    Send
                  </Button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            Ticket not found.
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
