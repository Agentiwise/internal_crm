import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TicketDetailSheet } from './TicketDetailSheet'
import { mockTickets } from '@/test/mocks/data'

// Mock hooks
const mockUseTicket = vi.fn()
const mockUseTicketComments = vi.fn()
const mockNavigate = vi.fn()

vi.mock('../hooks/useTickets', () => ({
  useTicket: (id: string | undefined) => mockUseTicket(id),
  useTicketComments: (id: string | undefined) => mockUseTicketComments(id),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    )
  }
}

describe('TicketDetailSheet', () => {
  // Create custom test ticket with expected values
  const ticketWithRelations = {
    id: 'ticket-1',
    ticket_number: 'TKT-001',
    merchant_id: 'merchant-1',
    subject: 'Payment Integration Issue',
    description: 'This is a test description',
    status: 'open',
    priority: 'high',
    created_at: '2024-03-01T09:00:00.000Z',
    merchants: { merchant_name: 'Acme Corp' },
    assigned_user: { full_name: 'John Support' },
    created_user: { full_name: 'Jane Creator' },
  }

  const mockComments = [
    {
      id: 'comment-1',
      body: 'First comment',
      created_at: '2024-01-15T10:00:00Z',
      users: { full_name: 'Commenter One' },
    },
    {
      id: 'comment-2',
      body: 'Second comment',
      created_at: '2024-01-16T10:00:00Z',
      users: { full_name: 'Commenter Two' },
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTicket.mockReturnValue({
      data: ticketWithRelations,
      isLoading: false,
    })
    mockUseTicketComments.mockReturnValue({
      data: mockComments,
    })
  })

  describe('when closed', () => {
    it('should not show content when open is false', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={false} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.queryByText('Payment Integration Issue')).not.toBeInTheDocument()
    })
  })

  describe('when open', () => {
    it('should show loading state', () => {
      mockUseTicket.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      // Should show skeletons
      expect(screen.queryByText('Payment Integration Issue')).not.toBeInTheDocument()
    })

    it('should show ticket not found when no ticket', () => {
      mockUseTicket.mockReturnValue({
        data: null,
        isLoading: false,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Ticket not found.')).toBeInTheDocument()
    })

    it('should display ticket number', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('TKT-001')).toBeInTheDocument()
    })

    it('should display ticket subject', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Payment Integration Issue')).toBeInTheDocument()
    })

    it('should display priority badge', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('high')).toBeInTheDocument()
    })

    it('should display status badge', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('open')).toBeInTheDocument()
    })

    it('should display merchant name with link', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Acme Corp')).toBeInTheDocument()
    })

    it('should display assigned user', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('John Support')).toBeInTheDocument()
    })

    it('should display Unassigned when no assigned user', () => {
      mockUseTicket.mockReturnValue({
        data: { ...ticketWithRelations, assigned_user: null },
        isLoading: false,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Unassigned')).toBeInTheDocument()
    })

    it('should display created by user', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Jane Creator')).toBeInTheDocument()
    })

    it('should display description', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('This is a test description')).toBeInTheDocument()
    })

    it('should display no description message when missing', () => {
      mockUseTicket.mockReturnValue({
        data: { ...ticketWithRelations, description: null },
        isLoading: false,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('No description provided.')).toBeInTheDocument()
    })
  })

  describe('comments', () => {
    it('should display comments', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('First comment')).toBeInTheDocument()
      expect(screen.getByText('Second comment')).toBeInTheDocument()
    })

    it('should display commenter names', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('Commenter One')).toBeInTheDocument()
      expect(screen.getByText('Commenter Two')).toBeInTheDocument()
    })

    it('should display no activity message when no comments', () => {
      mockUseTicketComments.mockReturnValue({
        data: [],
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('No activity yet.')).toBeInTheDocument()
    })

    it('should display avatar initials for commenters', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('CO')).toBeInTheDocument() // Commenter One
      expect(screen.getByText('CT')).toBeInTheDocument() // Commenter Two
    })
  })

  describe('add comment', () => {
    it('should render comment textarea', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByPlaceholderText('Add a comment...')).toBeInTheDocument()
    })

    it('should render Send button', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument()
    })

    it('should disable Send button when comment is empty', () => {
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByRole('button', { name: /send/i })).toBeDisabled()
    })

    it('should enable Send button when comment has content', async () => {
      const user = userEvent.setup()
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      const textarea = screen.getByPlaceholderText('Add a comment...')
      await user.type(textarea, 'New comment')

      expect(screen.getByRole('button', { name: /send/i })).not.toBeDisabled()
    })

    it('should keep Send disabled when only whitespace', async () => {
      const user = userEvent.setup()
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      const textarea = screen.getByPlaceholderText('Add a comment...')
      await user.type(textarea, '   ')

      expect(screen.getByRole('button', { name: /send/i })).toBeDisabled()
    })
  })

  describe('navigation', () => {
    it('should navigate to merchant when merchant link clicked', async () => {
      const mockOnOpenChange = vi.fn()
      const user = userEvent.setup()
      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={mockOnOpenChange} />,
        { wrapper: createWrapper() }
      )

      const merchantLink = screen.getByText('Acme Corp')
      await user.click(merchantLink)

      expect(mockOnOpenChange).toHaveBeenCalledWith(false)
      expect(mockNavigate).toHaveBeenCalledWith(`/merchants/${ticketWithRelations.merchant_id}`)
    })
  })

  describe('status formatting', () => {
    it('should format in_progress status', () => {
      mockUseTicket.mockReturnValue({
        data: { ...ticketWithRelations, status: 'in_progress' },
        isLoading: false,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('in progress')).toBeInTheDocument()
    })

    it('should format waiting_on_merchant status', () => {
      mockUseTicket.mockReturnValue({
        data: { ...ticketWithRelations, status: 'waiting_on_merchant' },
        isLoading: false,
      })

      render(
        <TicketDetailSheet ticketId="ticket-1" open={true} onOpenChange={vi.fn()} />,
        { wrapper: createWrapper() }
      )

      expect(screen.getByText('waiting on merchant')).toBeInTheDocument()
    })
  })
})
