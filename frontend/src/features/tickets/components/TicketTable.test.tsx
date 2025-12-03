import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TicketTable } from './TicketTable'
import { mockTickets } from '@/test/mocks/data'

describe('TicketTable', () => {
  const mockOnTicketClick = vi.fn()

  // Create custom test tickets with expected values
  const ticketsWithRelations = [
    {
      id: 'ticket-1',
      ticket_number: 'TKT-001',
      subject: 'Payment Integration Issue',
      status: 'open',
      priority: 'high',
      created_at: '2024-03-01T09:00:00.000Z',
      merchants: { merchant_name: 'Acme Corp' },
      assigned_user: { full_name: 'John Support' },
    },
    {
      id: 'ticket-2',
      ticket_number: 'TKT-002',
      subject: 'Account Setup Help',
      status: 'in_progress',
      priority: 'medium',
      created_at: '2024-03-02T11:00:00.000Z',
      merchants: { merchant_name: 'Acme Corp' },
      assigned_user: { full_name: 'John Support' },
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('should show skeleton loaders when loading', () => {
      render(
        <TicketTable tickets={undefined} isLoading={true} onTicketClick={mockOnTicketClick} />
      )

      // Should not show table content
      expect(screen.queryByText('Ticket')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no tickets', () => {
      render(
        <TicketTable tickets={[]} isLoading={false} onTicketClick={mockOnTicketClick} />
      )

      expect(screen.getByText('No tickets found.')).toBeInTheDocument()
    })

    it('should show empty message when tickets is undefined', () => {
      render(
        <TicketTable tickets={undefined} isLoading={false} onTicketClick={mockOnTicketClick} />
      )

      expect(screen.getByText('No tickets found.')).toBeInTheDocument()
    })
  })

  describe('table headers', () => {
    it('should display all table headers', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('Ticket')).toBeInTheDocument()
      expect(screen.getByText('Merchant')).toBeInTheDocument()
      expect(screen.getByText('Priority')).toBeInTheDocument()
      expect(screen.getByText('Status')).toBeInTheDocument()
      expect(screen.getByText('Assigned To')).toBeInTheDocument()
      expect(screen.getByText('Created')).toBeInTheDocument()
    })
  })

  describe('ticket rows', () => {
    it('should display ticket numbers', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('TKT-001')).toBeInTheDocument()
      expect(screen.getByText('TKT-002')).toBeInTheDocument()
    })

    it('should display ticket subjects', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('Payment Integration Issue')).toBeInTheDocument()
      expect(screen.getByText('Account Setup Help')).toBeInTheDocument()
    })

    it('should display merchant names', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getAllByText('Acme Corp')).toHaveLength(2)
    })

    it('should display dash when merchant is missing', () => {
      const ticketsNoMerchant = [{ ...ticketsWithRelations[0], merchants: null }]
      render(
        <TicketTable
          tickets={ticketsNoMerchant}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('-')).toBeInTheDocument()
    })

    it('should display priority badges', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('high')).toBeInTheDocument()
      expect(screen.getByText('medium')).toBeInTheDocument()
    })

    it('should display status badges with formatted text', () => {
      const ticketsInProgress = [{ ...ticketsWithRelations[0], status: 'in_progress' }]
      render(
        <TicketTable
          tickets={ticketsInProgress}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('in progress')).toBeInTheDocument()
    })

    it('should display assigned user name', () => {
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getAllByText('John Support')).toHaveLength(2)
    })

    it('should display Unassigned when no assigned user', () => {
      const ticketsUnassigned = [{ ...ticketsWithRelations[0], assigned_user: null }]
      render(
        <TicketTable
          tickets={ticketsUnassigned}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('Unassigned')).toBeInTheDocument()
    })
  })

  describe('row click', () => {
    it('should call onTicketClick with ticket id when row is clicked', async () => {
      const user = userEvent.setup()
      render(
        <TicketTable
          tickets={ticketsWithRelations}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      const row = screen.getByText('Payment Integration Issue').closest('tr')!
      await user.click(row)

      expect(mockOnTicketClick).toHaveBeenCalledWith(ticketsWithRelations[0].id)
    })
  })

  describe('priority badge variants', () => {
    it('should show correct variant for low priority', () => {
      const lowPriorityTicket = [{ ...ticketsWithRelations[0], priority: 'low' }]
      render(
        <TicketTable
          tickets={lowPriorityTicket}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('low')).toBeInTheDocument()
    })

    it('should show correct variant for urgent priority', () => {
      const urgentTicket = [{ ...ticketsWithRelations[0], priority: 'urgent' }]
      render(
        <TicketTable
          tickets={urgentTicket}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('urgent')).toBeInTheDocument()
    })
  })

  describe('status badge variants', () => {
    it('should show correct variant for waiting_on_merchant status', () => {
      const waitingTicket = [{ ...ticketsWithRelations[0], status: 'waiting_on_merchant' }]
      render(
        <TicketTable
          tickets={waitingTicket}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('waiting on merchant')).toBeInTheDocument()
    })

    it('should show correct variant for resolved status', () => {
      const resolvedTicket = [{ ...ticketsWithRelations[0], status: 'resolved' }]
      render(
        <TicketTable
          tickets={resolvedTicket}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('resolved')).toBeInTheDocument()
    })

    it('should show correct variant for closed status', () => {
      const closedTicket = [{ ...ticketsWithRelations[0], status: 'closed' }]
      render(
        <TicketTable
          tickets={closedTicket}
          isLoading={false}
          onTicketClick={mockOnTicketClick}
        />
      )

      expect(screen.getByText('closed')).toBeInTheDocument()
    })
  })
})
