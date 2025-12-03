import { useState, useMemo, useCallback } from 'react'
import { useTicketsForKanban, useUpdateTicket } from '../hooks/useTickets'
import { TicketKanbanColumn } from './TicketKanbanColumn'
import { TicketDetailSheet } from './TicketDetailSheet'
import { ScrollArea, ScrollBar } from '@/shared/components/ui/scroll-area'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { Search, Filter, RefreshCw } from 'lucide-react'
import type { TicketCardData } from './TicketKanbanCard'
import type { TicketStatus, TicketPriority } from '@/lib/database.types'

const COLUMNS: { status: TicketStatus; title: string }[] = [
  { status: 'open', title: 'Open' },
  { status: 'in_progress', title: 'In Progress' },
  { status: 'waiting_on_customer', title: 'Waiting on Customer' },
  { status: 'resolved', title: 'Resolved' },
  { status: 'closed', title: 'Closed' },
]

export function TicketKanbanBoard() {
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [draggedTicketId, setDraggedTicketId] = useState<string | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<TicketStatus | null>(null)

  const { data, isLoading, refetch } = useTicketsForKanban()
  const updateTicket = useUpdateTicket()

  const tickets = data?.data as TicketCardData[] | undefined

  const filteredTickets = useMemo(() => {
    if (!tickets) return []

    return tickets.filter((ticket) => {
      const matchesSearch =
        !searchQuery ||
        ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.ticket_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.merchants?.merchant_name?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesPriority =
        priorityFilter === 'all' || ticket.priority === priorityFilter

      return matchesSearch && matchesPriority
    })
  }, [tickets, searchQuery, priorityFilter])

  const ticketsByStatus = useMemo(() => {
    const grouped: Record<TicketStatus, TicketCardData[]> = {
      open: [],
      in_progress: [],
      waiting_on_customer: [],
      resolved: [],
      closed: [],
    }

    filteredTickets.forEach((ticket) => {
      if (grouped[ticket.status]) {
        grouped[ticket.status].push(ticket)
      }
    })

    return grouped
  }, [filteredTickets])

  const handleTicketClick = useCallback((ticketId: string) => {
    setSelectedTicketId(ticketId)
    setSheetOpen(true)
  }, [])

  const handleDragStart = useCallback((e: React.DragEvent, ticketId: string) => {
    setDraggedTicketId(ticketId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', ticketId)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent, status: TicketStatus) => {
    e.preventDefault()
    setDragOverColumn(status)
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent, newStatus: TicketStatus) => {
      e.preventDefault()
      const ticketId = e.dataTransfer.getData('text/plain')

      if (!ticketId) return

      const ticket = tickets?.find((t) => t.id === ticketId)
      if (!ticket || ticket.status === newStatus) {
        setDraggedTicketId(null)
        setDragOverColumn(null)
        return
      }

      try {
        await updateTicket.mutateAsync({
          id: ticketId,
          status: newStatus,
        })
      } catch {
        // Error handling is done by React Query
      } finally {
        setDraggedTicketId(null)
        setDragOverColumn(null)
      }
    },
    [tickets, updateTicket]
  )

  const handleDragEnd = useCallback(() => {
    setDraggedTicketId(null)
    setDragOverColumn(null)
  }, [])

  return (
    <div className="flex flex-col h-full" onDragEnd={handleDragEnd}>
      {/* Filters */}
      <div className="flex items-center gap-4 p-4 border-b bg-background">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => refetch()}
          disabled={isLoading}
          aria-label="Refresh tickets"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Search results feedback */}
      {(searchQuery || priorityFilter !== 'all') && (
        <div className="px-6 py-2 bg-muted/50 border-b text-sm text-muted-foreground">
          Showing {filteredTickets.length} of {tickets?.length || 0} tickets
          {searchQuery && ` matching "${searchQuery}"`}
          {priorityFilter !== 'all' && ` with ${priorityFilter} priority`}
        </div>
      )}

      {/* Kanban Board */}
      <ScrollArea className="flex-1">
        <div className="flex gap-4 p-4 min-h-full">
          {COLUMNS.map(({ status, title }) => (
            <TicketKanbanColumn
              key={status}
              status={status}
              title={title}
              tickets={ticketsByStatus[status]}
              isLoading={isLoading}
              onTicketClick={handleTicketClick}
              onDragStart={handleDragStart}
              onDragOver={(e) => handleDragOver(e, status)}
              onDrop={handleDrop}
              isDragOver={dragOverColumn === status && draggedTicketId !== null}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {/* Ticket Detail Sheet */}
      <TicketDetailSheet
        ticketId={selectedTicketId}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  )
}
