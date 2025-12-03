import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TicketsTab } from './TicketsTab'
import { mockTickets } from '@/test/mocks/data'

// Mock hooks
const mockUseMerchantTickets = vi.fn()

vi.mock('../../hooks/useMerchants', () => ({
  useMerchantTickets: (merchantId: string, page: number) =>
    mockUseMerchantTickets(merchantId, page),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

describe('TicketsTab', () => {
  const merchantId = 'merchant-1'

  const ticketsWithDetails = mockTickets.map((t) => ({
    ...t,
    assigned_to_name: 'Support Agent',
  }))

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseMerchantTickets.mockReturnValue({
      data: {
        data: ticketsWithDetails,
        total_pages: 1,
      },
      isLoading: false,
    })
  })

  describe('loading state', () => {
    it('should show skeletons when loading', () => {
      mockUseMerchantTickets.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      // Should not show header
      expect(screen.queryByText('Support Tickets')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no tickets', () => {
      mockUseMerchantTickets.mockReturnValue({
        data: { data: [], total_pages: 0 },
        isLoading: false,
      })

      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('No tickets found for this merchant.')).toBeInTheDocument()
    })
  })

  describe('rendering', () => {
    it('should display Support Tickets header', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Support Tickets')).toBeInTheDocument()
    })

    it('should display Create Ticket button', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /create ticket/i })).toBeInTheDocument()
    })

    it('should display ticket numbers', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('TKT-001')).toBeInTheDocument()
      expect(screen.getByText('TKT-002')).toBeInTheDocument()
    })

    it('should display ticket subjects', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Payment processing issue')).toBeInTheDocument()
      expect(screen.getByText('Account verification')).toBeInTheDocument()
    })

    it('should display priority badges', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('high')).toBeInTheDocument()
      expect(screen.getByText('medium')).toBeInTheDocument()
    })

    it('should display status badges with formatting', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('open')).toBeInTheDocument()
      expect(screen.getByText('in progress')).toBeInTheDocument()
    })

    it('should display assigned user when available', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getAllByText(/Assigned: Support Agent/).length).toBeGreaterThan(0)
    })

    it('should display ticket descriptions', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText(/Customer is experiencing issues/)).toBeInTheDocument()
    })
  })

  describe('pagination', () => {
    it('should not show pagination for single page', () => {
      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument()
    })

    it('should show pagination for multiple pages', () => {
      mockUseMerchantTickets.mockReturnValue({
        data: { data: ticketsWithDetails, total_pages: 3 },
        isLoading: false,
      })

      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
    })

    it('should disable Previous on first page', () => {
      mockUseMerchantTickets.mockReturnValue({
        data: { data: ticketsWithDetails, total_pages: 3 },
        isLoading: false,
      })

      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    })

    it('should navigate to next page when clicked', async () => {
      const user = userEvent.setup()
      mockUseMerchantTickets.mockReturnValue({
        data: { data: ticketsWithDetails, total_pages: 3 },
        isLoading: false,
      })

      render(<TicketsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /next/i }))

      expect(mockUseMerchantTickets).toHaveBeenLastCalledWith(merchantId, 2)
    })
  })
})
