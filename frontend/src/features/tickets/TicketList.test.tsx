import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TicketList } from './TicketList'
import { mockTickets } from '@/test/mocks/data'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

// Mock hooks
const mockUseTickets = vi.fn()
const mockNavigate = vi.fn()

vi.mock('./hooks/useTickets', () => ({
  useTickets: () => mockUseTickets(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock child components
vi.mock('./components/TicketFilters', () => ({
  TicketFilters: ({
    status,
    priority,
    onStatusChange,
    onPriorityChange,
    onClear,
  }: {
    status: string
    priority: string
    onStatusChange: (v: string) => void
    onPriorityChange: (v: string) => void
    onClear: () => void
  }) => (
    <div data-testid="ticket-filters">
      <select
        data-testid="status-select"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">All</option>
        <option value="open">Open</option>
        <option value="in_progress">In Progress</option>
      </select>
      <select
        data-testid="priority-select"
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
      >
        <option value="">All</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
      </select>
      <button data-testid="clear-filters" onClick={onClear}>
        Clear
      </button>
    </div>
  ),
}))

vi.mock('./components/TicketTable', () => ({
  TicketTable: ({
    tickets,
    isLoading,
    onTicketClick,
  }: {
    tickets: unknown[]
    isLoading: boolean
    onTicketClick: (id: string) => void
  }) => (
    <div data-testid="ticket-table">
      {isLoading ? (
        <span>Loading...</span>
      ) : tickets?.length ? (
        tickets.map((t: any) => (
          <div
            key={t.id}
            data-testid="ticket-row"
            onClick={() => onTicketClick(t.id)}
          >
            {t.subject}
          </div>
        ))
      ) : (
        <span>No tickets</span>
      )}
    </div>
  ),
}))

vi.mock('./components/TicketDetailSheet', () => ({
  TicketDetailSheet: ({
    ticketId,
    open,
    onOpenChange,
  }: {
    ticketId: string | null
    open: boolean
    onOpenChange: (open: boolean) => void
  }) =>
    open ? (
      <div data-testid="ticket-detail-sheet">
        Ticket: {ticketId}
        <button onClick={() => onOpenChange(false)}>Close</button>
      </div>
    ) : null,
}))

vi.mock('./components/TicketKanbanBoard', () => ({
  TicketKanbanBoard: () => <div data-testid="kanban-board">Kanban Board</div>,
}))

vi.mock('@/features/merchants/components/MerchantPagination', () => ({
  MerchantPagination: ({
    page,
    totalPages,
    onPageChange,
  }: {
    page: number
    totalPages: number
    onPageChange: (p: number) => void
  }) => (
    <div data-testid="pagination">
      <span>
        Page {page} of {totalPages}
      </span>
      <button onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  ),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <TooltipProvider>{children}</TooltipProvider>
        </MemoryRouter>
      </QueryClientProvider>
    )
  }
}

describe('TicketList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTickets.mockReturnValue({
      data: {
        data: mockTickets,
        total_count: 3,
        page: 1,
        page_size: 20,
        total_pages: 1,
      },
      isLoading: false,
    })
  })

  describe('rendering', () => {
    it('should render page title and description', () => {
      render(<TicketList />, { wrapper: createWrapper() })

      expect(
        screen.getByRole('heading', { name: /support tickets/i })
      ).toBeInTheDocument()
      expect(
        screen.getByText(/manage and track customer support requests/i)
      ).toBeInTheDocument()
    })

    it('should render Create Ticket button', () => {
      render(<TicketList />, { wrapper: createWrapper() })

      expect(
        screen.getByRole('button', { name: /create ticket/i })
      ).toBeInTheDocument()
    })

    it('should render view toggle tabs', () => {
      render(<TicketList />, { wrapper: createWrapper() })

      expect(screen.getByRole('tab', { name: /kanban/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /list/i })).toBeInTheDocument()
    })
  })

  describe('view modes', () => {
    it('should show kanban board by default', () => {
      render(<TicketList />, { wrapper: createWrapper() })

      expect(screen.getByTestId('kanban-board')).toBeInTheDocument()
      expect(screen.queryByTestId('ticket-table')).not.toBeInTheDocument()
    })

    it('should switch to list view when List tab is clicked', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.queryByTestId('kanban-board')).not.toBeInTheDocument()
      expect(screen.getByTestId('ticket-table')).toBeInTheDocument()
    })

    it('should switch back to kanban view when Kanban tab is clicked', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      // Switch to list
      await user.click(screen.getByRole('tab', { name: /list/i }))
      expect(screen.getByTestId('ticket-table')).toBeInTheDocument()

      // Switch back to kanban
      await user.click(screen.getByRole('tab', { name: /kanban/i }))
      expect(screen.getByTestId('kanban-board')).toBeInTheDocument()
    })
  })

  describe('Create Ticket button', () => {
    it('should navigate to new ticket page when clicked', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /create ticket/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/tickets/new')
    })
  })

  describe('list view', () => {
    it('should show filters in list view', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByTestId('ticket-filters')).toBeInTheDocument()
    })

    it('should show ticket table in list view', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByTestId('ticket-table')).toBeInTheDocument()
    })

    it('should render tickets in table', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByText('Payment processing issue')).toBeInTheDocument()
    })
  })

  describe('filtering in list view', () => {
    it('should update status filter', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      const statusSelect = screen.getByTestId('status-select')
      await user.selectOptions(statusSelect, 'open')

      expect(statusSelect).toHaveValue('open')
    })

    it('should update priority filter', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      const prioritySelect = screen.getByTestId('priority-select')
      await user.selectOptions(prioritySelect, 'high')

      expect(prioritySelect).toHaveValue('high')
    })

    it('should clear filters', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      // Set filters
      await user.selectOptions(screen.getByTestId('status-select'), 'open')
      await user.selectOptions(screen.getByTestId('priority-select'), 'high')

      // Clear
      await user.click(screen.getByTestId('clear-filters'))

      expect(screen.getByTestId('status-select')).toHaveValue('')
      expect(screen.getByTestId('priority-select')).toHaveValue('')
    })
  })

  describe('ticket detail sheet', () => {
    it('should open detail sheet when ticket is clicked', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      const ticketRow = screen.getAllByTestId('ticket-row')[0]
      await user.click(ticketRow)

      expect(screen.getByTestId('ticket-detail-sheet')).toBeInTheDocument()
    })

    it('should close detail sheet when close button is clicked', async () => {
      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      // Open sheet
      await user.click(screen.getAllByTestId('ticket-row')[0])
      expect(screen.getByTestId('ticket-detail-sheet')).toBeInTheDocument()

      // Close sheet
      await user.click(screen.getByRole('button', { name: /close/i }))
      expect(screen.queryByTestId('ticket-detail-sheet')).not.toBeInTheDocument()
    })
  })

  describe('loading state', () => {
    it('should show loading state in table', async () => {
      mockUseTickets.mockReturnValue({
        data: null,
        isLoading: true,
      })

      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByText('Loading...')).toBeInTheDocument()
    })
  })

  describe('pagination', () => {
    it('should render pagination when there are multiple pages', async () => {
      mockUseTickets.mockReturnValue({
        data: {
          data: mockTickets,
          total_count: 50,
          page: 1,
          page_size: 20,
          total_pages: 3,
        },
        isLoading: false,
      })

      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByTestId('pagination')).toBeInTheDocument()
    })

    it('should not render pagination when single page', async () => {
      mockUseTickets.mockReturnValue({
        data: {
          data: mockTickets,
          total_count: 3,
          page: 1,
          page_size: 20,
          total_pages: 1,
        },
        isLoading: false,
      })

      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty state when no tickets', async () => {
      mockUseTickets.mockReturnValue({
        data: {
          data: [],
          total_count: 0,
          page: 1,
          page_size: 20,
          total_pages: 0,
        },
        isLoading: false,
      })

      const user = userEvent.setup()
      render(<TicketList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('tab', { name: /list/i }))

      expect(screen.getByText('No tickets')).toBeInTheDocument()
    })
  })
})
