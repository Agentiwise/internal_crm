import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  useMerchants,
  useMerchant,
  useCreateMerchant,
  useUpdateMerchant,
  useMerchantActivities,
  useMerchantTickets,
  useMerchantTransactions,
  useMerchantTasks,
} from './useMerchants'
import { mockMerchantSummaries, mockMerchants } from '@/test/mocks/data'

// Mock supabase
const mockRpc = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase', () => ({
  supabase: {
    rpc: (...args: unknown[]) => mockRpc(...args),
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

describe('useMerchants hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useMerchants', () => {
    it('should fetch merchants with default parameters', async () => {
      const mockResult = {
        data: mockMerchantSummaries,
        total_count: 2,
        page: 1,
        page_size: 20,
        total_pages: 1,
      }
      mockRpc.mockResolvedValue({ data: mockResult, error: null })

      const { result } = renderHook(() => useMerchants(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('search_merchants', {
        search_query: null,
        status_filter: null,
        assigned_to_filter: null,
        page_num: 1,
        page_size: 20,
      })
      expect(result.current.data).toEqual(mockResult)
    })

    it('should fetch merchants with search parameter', async () => {
      mockRpc.mockResolvedValue({ data: { data: [], total_count: 0 }, error: null })

      const { result } = renderHook(() => useMerchants({ search: 'acme' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('search_merchants', {
        search_query: 'acme',
        status_filter: null,
        assigned_to_filter: null,
        page_num: 1,
        page_size: 20,
      })
    })

    it('should fetch merchants with status filter', async () => {
      mockRpc.mockResolvedValue({ data: { data: [], total_count: 0 }, error: null })

      const { result } = renderHook(() => useMerchants({ status: 'active' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('search_merchants', {
        search_query: null,
        status_filter: 'active',
        assigned_to_filter: null,
        page_num: 1,
        page_size: 20,
      })
    })

    it('should fetch merchants with pagination', async () => {
      mockRpc.mockResolvedValue({ data: { data: [], total_count: 0 }, error: null })

      const { result } = renderHook(() => useMerchants({ page: 2, page_size: 10 }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('search_merchants', {
        search_query: null,
        status_filter: null,
        assigned_to_filter: null,
        page_num: 2,
        page_size: 10,
      })
    })

    it('should handle errors', async () => {
      const error = new Error('Database error')
      mockRpc.mockResolvedValue({ data: null, error })

      const { result } = renderHook(() => useMerchants(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      expect(result.current.error).toEqual(error)
    })
  })

  describe('useMerchant', () => {
    it('should fetch single merchant details', async () => {
      const mockMerchantDetails = {
        ...mockMerchants[0],
        contacts: [],
        stats: {},
      }
      mockRpc.mockResolvedValue({ data: mockMerchantDetails, error: null })

      const { result } = renderHook(() => useMerchant('merchant-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('get_merchant_details', {
        merchant_uuid: 'merchant-1',
      })
      expect(result.current.data).toEqual(mockMerchantDetails)
    })

    it('should not fetch when merchantId is undefined', () => {
      mockRpc.mockResolvedValue({ data: null, error: null })

      const { result } = renderHook(() => useMerchant(undefined), {
        wrapper: createWrapper(),
      })

      expect(result.current.isLoading).toBe(false)
      expect(result.current.fetchStatus).toBe('idle')
      expect(mockRpc).not.toHaveBeenCalled()
    })
  })

  describe('useCreateMerchant', () => {
    it('should create a new merchant', async () => {
      const newMerchant = {
        merchant_id: 'MID-NEW',
        merchant_name: 'New Merchant',
      }
      const createdMerchant = { id: 'new-id', ...newMerchant }

      const mockSelect = vi.fn().mockReturnThis()
      const mockSingle = vi.fn().mockResolvedValue({ data: createdMerchant, error: null })
      mockFrom.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: mockSelect,
        }),
      })
      mockSelect.mockReturnValue({ single: mockSingle })

      const { result } = renderHook(() => useCreateMerchant(), {
        wrapper: createWrapper(),
      })

      result.current.mutate(newMerchant)

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('merchants')
      expect(result.current.data).toEqual(createdMerchant)
    })

    it('should handle create errors', async () => {
      const error = new Error('Create failed')
      mockFrom.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error }),
          }),
        }),
      })

      const { result } = renderHook(() => useCreateMerchant(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ merchant_name: 'Test', merchant_id: 'test-id' })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })

  describe('useUpdateMerchant', () => {
    it('should update an existing merchant', async () => {
      const updatedMerchant = { id: 'merchant-1', merchant_name: 'Updated Name' }

      const mockSelect = vi.fn().mockReturnThis()
      const mockSingle = vi.fn().mockResolvedValue({ data: updatedMerchant, error: null })
      mockFrom.mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: mockSelect,
          }),
        }),
      })
      mockSelect.mockReturnValue({ single: mockSingle })

      const { result } = renderHook(() => useUpdateMerchant(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ id: 'merchant-1', merchant_name: 'Updated Name' })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('merchants')
    })
  })

  describe('useMerchantActivities', () => {
    it('should fetch merchant activities', async () => {
      const mockActivities = {
        data: [],
        total_count: 0,
        page: 1,
        page_size: 20,
      }
      mockRpc.mockResolvedValue({ data: mockActivities, error: null })

      const { result } = renderHook(() => useMerchantActivities('merchant-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('get_merchant_activities', {
        merchant_uuid: 'merchant-1',
        page_num: 1,
        page_size: 20,
      })
    })

    it('should not fetch when merchantId is undefined', () => {
      const { result } = renderHook(() => useMerchantActivities(undefined), {
        wrapper: createWrapper(),
      })

      expect(result.current.fetchStatus).toBe('idle')
    })
  })

  describe('useMerchantTickets', () => {
    it('should fetch merchant tickets', async () => {
      const mockTickets = {
        data: [],
        total_count: 0,
      }
      mockRpc.mockResolvedValue({ data: mockTickets, error: null })

      const { result } = renderHook(() => useMerchantTickets('merchant-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('get_merchant_tickets', {
        merchant_uuid: 'merchant-1',
        page_num: 1,
        page_size: 20,
      })
    })
  })

  describe('useMerchantTransactions', () => {
    it('should fetch merchant transactions', async () => {
      const mockTransactions = {
        data: [],
        total_count: 0,
      }
      mockRpc.mockResolvedValue({ data: mockTransactions, error: null })

      const { result } = renderHook(() => useMerchantTransactions('merchant-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockRpc).toHaveBeenCalledWith('get_merchant_transactions', {
        merchant_uuid: 'merchant-1',
        page_num: 1,
        page_size: 20,
      })
    })
  })

  describe('useMerchantTasks', () => {
    it('should fetch merchant tasks', async () => {
      const mockTasks = [{ id: 'task-1', title: 'Test Task' }]

      const mockSelect = vi.fn().mockReturnThis()
      const mockEq = vi.fn().mockReturnThis()
      const mockIs = vi.fn().mockReturnThis()
      const mockOrder = vi.fn().mockReturnThis()
      const mockRange = vi.fn().mockResolvedValue({ data: mockTasks, error: null })

      mockFrom.mockReturnValue({
        select: mockSelect,
      })
      mockSelect.mockReturnValue({ eq: mockEq })
      mockEq.mockReturnValue({ is: mockIs })
      mockIs.mockReturnValue({ order: mockOrder })
      mockOrder.mockReturnValue({ range: mockRange })

      const { result } = renderHook(() => useMerchantTasks('merchant-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('tasks')
      expect(result.current.data).toEqual(mockTasks)
    })
  })
})
