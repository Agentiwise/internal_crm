import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  useTickets,
  useTicketsForKanban,
  useTicket,
  useCreateTicket,
  useUpdateTicket,
  useTicketComments,
} from './useTickets'
import { mockTickets } from '@/test/mocks/data'

// Mock supabase
const mockFrom = vi.fn()

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => mockFrom(table),
  },
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

// Helper to create chainable mock
function createChainableMock(data: unknown, error: Error | null = null, count = 0) {
  const mock = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data, error }),
  }

  // Override the final method to return the data
  mock.limit.mockResolvedValue({ data, error, count })
  mock.range.mockResolvedValue({ data, error, count })
  mock.order.mockReturnValue(mock) // Allow chaining

  return mock
}

describe('useTickets hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useTicketsForKanban', () => {
    it('should fetch all tickets for kanban board', async () => {
      const ticketsWithRelations = mockTickets.map((t) => ({
        ...t,
        merchants: { merchant_name: 'Test Merchant' },
        assigned_user: { full_name: 'John Doe' },
        created_user: { full_name: 'Jane Doe' },
      }))

      const chainMock = createChainableMock(ticketsWithRelations, null, 3)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicketsForKanban(), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('support_tickets')
      expect(result.current.data).toEqual({
        data: ticketsWithRelations,
        total_count: 3,
      })
    })

    it('should handle errors', async () => {
      const error = new Error('Database error')
      const chainMock = createChainableMock(null, error)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicketsForKanban(), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })

  describe('useTickets', () => {
    it('should fetch tickets with default parameters', async () => {
      const ticketsWithRelations = mockTickets.map((t) => ({
        ...t,
        merchants: { merchant_name: 'Test Merchant' },
        assigned_user: { full_name: 'John Doe' },
        created_user: { full_name: 'Jane Doe' },
      }))

      const chainMock = createChainableMock(ticketsWithRelations, null, 3)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTickets(), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('support_tickets')
    })

    it('should filter by status', async () => {
      const chainMock = createChainableMock([], null, 0)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTickets({ status: 'open' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('status', 'open')
    })

    it('should filter by priority', async () => {
      const chainMock = createChainableMock([], null, 0)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTickets({ priority: 'high' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('priority', 'high')
    })

    it('should not filter when status is "all"', async () => {
      const chainMock = createChainableMock(mockTickets, null, 3)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTickets({ status: 'all' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      // Should not have called eq with status
      const eqCalls = chainMock.eq.mock.calls
      const statusCall = eqCalls.find((call: unknown[]) => call[0] === 'status')
      expect(statusCall).toBeUndefined()
    })

    it('should handle pagination', async () => {
      const chainMock = createChainableMock(mockTickets.slice(0, 2), null, 50)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTickets({ page: 2, page_size: 10 }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      // range should be called with (10, 19) for page 2 with page_size 10
      expect(chainMock.range).toHaveBeenCalledWith(10, 19)
    })
  })

  describe('useTicket', () => {
    it('should fetch a single ticket', async () => {
      const ticketWithRelations = {
        ...mockTickets[0],
        merchants: { id: 'merchant-1', merchant_name: 'Test', merchant_id: 'MID-001' },
        assigned_user: { id: 'user-1', full_name: 'John', email: 'john@example.com' },
        created_user: { id: 'user-2', full_name: 'Jane', email: 'jane@example.com' },
      }

      const chainMock = createChainableMock(ticketWithRelations)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicket('ticket-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('id', 'ticket-1')
      expect(result.current.data).toEqual(ticketWithRelations)
    })

    it('should not fetch when ticketId is undefined', () => {
      const chainMock = createChainableMock(null)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicket(undefined), {
        wrapper: createWrapper(),
      })

      expect(result.current.fetchStatus).toBe('idle')
      expect(mockFrom).not.toHaveBeenCalled()
    })
  })

  describe('useCreateTicket', () => {
    it('should create a new ticket', async () => {
      const newTicket = {
        merchant_id: 'merchant-1',
        subject: 'New Issue',
        description: 'Description',
        priority: 'medium',
      }
      const createdTicket = { id: 'new-ticket', ticket_number: 'TKT-100', ...newTicket }

      const chainMock = createChainableMock(createdTicket)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCreateTicket(), {
        wrapper: createWrapper(),
      })

      result.current.mutate(newTicket)

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('support_tickets')
      expect(chainMock.insert).toHaveBeenCalledWith(newTicket)
    })

    it('should handle create errors', async () => {
      const error = new Error('Create failed')
      const chainMock = createChainableMock(null, error)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCreateTicket(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ subject: 'Test', merchant_id: 'test-merchant-id' })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })

  describe('useUpdateTicket', () => {
    it('should update an existing ticket', async () => {
      const updatedTicket = { id: 'ticket-1', status: 'resolved' }

      const chainMock = createChainableMock(updatedTicket)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useUpdateTicket(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ id: 'ticket-1', status: 'resolved' })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('support_tickets')
      expect(chainMock.update).toHaveBeenCalledWith({ status: 'resolved' })
      expect(chainMock.eq).toHaveBeenCalledWith('id', 'ticket-1')
    })
  })

  describe('useTicketComments', () => {
    it('should fetch ticket comments', async () => {
      const comments = [
        {
          id: 'comment-1',
          description: 'Comment text',
          created_at: '2024-03-01T10:00:00Z',
          users: { full_name: 'John Doe' },
        },
      ]

      const chainMock = createChainableMock(comments)
      chainMock.order.mockResolvedValue({ data: comments, error: null })
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicketComments('ticket-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('activities')
    })

    it('should not fetch when ticketId is undefined', () => {
      const chainMock = createChainableMock(null)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTicketComments(undefined), {
        wrapper: createWrapper(),
      })

      expect(result.current.fetchStatus).toBe('idle')
    })
  })
})
