import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  useMyTasks,
  useTask,
  useCreateTask,
  useUpdateTask,
  useCompleteTask,
} from './useTasks'
import { mockTasks } from '@/test/mocks/data'

// Mock supabase
const mockFrom = vi.fn()

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: (table: string) => mockFrom(table),
  },
}))

// Mock useAuth
const mockProfile = { id: 'user-1', role: 'sales' }
vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({
    profile: mockProfile,
  }),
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

  mock.range.mockResolvedValue({ data, error, count })
  mock.order.mockReturnValue(mock)

  return mock
}

describe('useTasks hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useMyTasks', () => {
    it('should fetch tasks for current user', async () => {
      const tasksWithRelations = mockTasks.map((t) => ({
        ...t,
        merchants: { id: 'merchant-1', merchant_name: 'Test Merchant' },
        assigned_user: { full_name: 'John Doe' },
      }))

      const chainMock = createChainableMock(tasksWithRelations, null, 3)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks(), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('tasks')
      expect(chainMock.eq).toHaveBeenCalledWith('assigned_to', 'user-1')
    })

    it('should filter by status', async () => {
      const chainMock = createChainableMock([], null, 0)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks({ status: 'pending' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('status', 'pending')
    })

    it('should filter by priority', async () => {
      const chainMock = createChainableMock([], null, 0)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks({ priority: 'high' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('priority', 'high')
    })

    it('should not filter when status is "all"', async () => {
      const chainMock = createChainableMock(mockTasks, null, 3)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks({ status: 'all' }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      // Check that eq was called but not with status
      const eqCalls = chainMock.eq.mock.calls
      const statusFilterCall = eqCalls.find(
        (call: unknown[]) => call[0] === 'status' && call[1] === 'all'
      )
      expect(statusFilterCall).toBeUndefined()
    })

    it('should handle pagination', async () => {
      const chainMock = createChainableMock(mockTasks.slice(0, 2), null, 50)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks({ page: 2, page_size: 10 }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.range).toHaveBeenCalledWith(10, 19)
    })

    it('should calculate pagination metadata', async () => {
      const chainMock = createChainableMock(mockTasks.slice(0, 2), null, 50)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useMyTasks({ page: 1, page_size: 20 }), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(result.current.data).toEqual({
        data: mockTasks.slice(0, 2),
        total_count: 50,
        page: 1,
        page_size: 20,
        total_pages: 3,
      })
    })
  })

  describe('useTask', () => {
    it('should fetch a single task', async () => {
      const taskWithRelations = {
        ...mockTasks[0],
        merchants: { id: 'merchant-1', merchant_name: 'Test', merchant_id: 'MID-001' },
        assigned_user: { id: 'user-1', full_name: 'John', email: 'john@example.com' },
      }

      const chainMock = createChainableMock(taskWithRelations)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTask('task-1'), {
        wrapper: createWrapper(),
      })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(chainMock.eq).toHaveBeenCalledWith('id', 'task-1')
      expect(result.current.data).toEqual(taskWithRelations)
    })

    it('should not fetch when taskId is undefined', () => {
      const chainMock = createChainableMock(null)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useTask(undefined), {
        wrapper: createWrapper(),
      })

      expect(result.current.fetchStatus).toBe('idle')
      expect(mockFrom).not.toHaveBeenCalled()
    })
  })

  describe('useCreateTask', () => {
    it('should create a new task', async () => {
      const newTask = {
        merchant_id: 'merchant-1',
        title: 'New Task',
        description: 'Description',
        priority: 'medium',
      }
      const createdTask = { id: 'new-task', ...newTask }

      const chainMock = createChainableMock(createdTask)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      })

      result.current.mutate(newTask)

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('tasks')
      expect(chainMock.insert).toHaveBeenCalledWith(newTask)
    })

    it('should handle create errors', async () => {
      const error = new Error('Create failed')
      const chainMock = createChainableMock(null, error)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ title: 'Test', merchant_id: 'test-merchant-id' })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })

  describe('useUpdateTask', () => {
    it('should update an existing task', async () => {
      const updatedTask = { id: 'task-1', status: 'in_progress' }

      const chainMock = createChainableMock(updatedTask)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useUpdateTask(), {
        wrapper: createWrapper(),
      })

      result.current.mutate({ id: 'task-1', status: 'in_progress' })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('tasks')
      expect(chainMock.update).toHaveBeenCalledWith({ status: 'in_progress' })
      expect(chainMock.eq).toHaveBeenCalledWith('id', 'task-1')
    })
  })

  describe('useCompleteTask', () => {
    it('should mark task as completed', async () => {
      const completedTask = { id: 'task-1', status: 'completed' }

      const chainMock = createChainableMock(completedTask)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCompleteTask(), {
        wrapper: createWrapper(),
      })

      result.current.mutate('task-1')

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(mockFrom).toHaveBeenCalledWith('tasks')
      expect(chainMock.update).toHaveBeenCalledWith({ status: 'completed' })
      expect(chainMock.eq).toHaveBeenCalledWith('id', 'task-1')
    })

    it('should handle complete errors', async () => {
      const error = new Error('Complete failed')
      const chainMock = createChainableMock(null, error)
      mockFrom.mockReturnValue(chainMock)

      const { result } = renderHook(() => useCompleteTask(), {
        wrapper: createWrapper(),
      })

      result.current.mutate('task-1')

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })
    })
  })
})
