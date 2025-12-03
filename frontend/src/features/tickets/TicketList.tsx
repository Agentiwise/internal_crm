import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTickets } from './hooks/useTickets'
import { TicketFilters } from './components/TicketFilters'
import { TicketTable } from './components/TicketTable'
import { TicketDetailSheet } from './components/TicketDetailSheet'
import { TicketKanbanBoard } from './components/TicketKanbanBoard'
import { MerchantPagination } from '@/features/merchants/components/MerchantPagination'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { Plus, LayoutGrid, List } from 'lucide-react'

type ViewMode = 'list' | 'kanban'

export function TicketList() {
  const navigate = useNavigate()
  const [viewMode, setViewMode] = useState<ViewMode>('kanban')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const { data, isLoading } = useTickets({
    status: status === 'all' ? '' : status,
    priority: priority === 'all' ? '' : priority,
    page,
    page_size: 20,
  })

  const handleClearFilters = () => {
    setStatus('')
    setPriority('')
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handlePriorityChange = (value: string) => {
    setPriority(value)
    setPage(1)
  }

  const handleTicketClick = (ticketId: string) => {
    setSelectedTicketId(ticketId)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between p-6 pb-4">
        <div>
          <h1 className="text-3xl font-bold">Support Tickets</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track customer support requests
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
            <TabsList>
              <TabsTrigger value="kanban" className="gap-2">
                <LayoutGrid className="h-4 w-4" />
                Kanban
              </TabsTrigger>
              <TabsTrigger value="list" className="gap-2">
                <List className="h-4 w-4" />
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button onClick={() => navigate('/tickets/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="flex-1 overflow-hidden">
          <TicketKanbanBoard />
        </div>
      ) : (
        <div className="p-6 pt-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">All Tickets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <TicketFilters
                status={status}
                priority={priority}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
                onClear={handleClearFilters}
              />

              <TicketTable
                tickets={data?.data}
                isLoading={isLoading}
                onTicketClick={handleTicketClick}
              />

              {data && data.total_pages > 1 && (
                <MerchantPagination
                  page={page}
                  totalPages={data.total_pages}
                  totalCount={data.total_count}
                  pageSize={20}
                  onPageChange={setPage}
                />
              )}
            </CardContent>
          </Card>

          <TicketDetailSheet
            ticketId={selectedTicketId}
            open={sheetOpen}
            onOpenChange={setSheetOpen}
          />
        </div>
      )}
    </div>
  )
}
