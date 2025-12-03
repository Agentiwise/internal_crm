import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TasksTab } from './TasksTab'
import { mockTasks } from '@/test/mocks/data'

// Mock hooks
const mockUseMerchantTasks = vi.fn()

vi.mock('../../hooks/useMerchants', () => ({
  useMerchantTasks: (merchantId: string, page: number) =>
    mockUseMerchantTasks(merchantId, page),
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

describe('TasksTab', () => {
  const merchantId = 'merchant-1'

  const tasksWithDetails = mockTasks.map((t) => ({
    ...t,
    users: { full_name: 'John Doe' },
  }))

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseMerchantTasks.mockReturnValue({
      data: tasksWithDetails,
      isLoading: false,
    })
  })

  describe('loading state', () => {
    it('should show skeletons when loading', () => {
      mockUseMerchantTasks.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      // Should not show header
      expect(screen.queryByText('Tasks')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no tasks', () => {
      mockUseMerchantTasks.mockReturnValue({
        data: [],
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('No tasks for this merchant.')).toBeInTheDocument()
    })

    it('should show empty message when tasks is null', () => {
      mockUseMerchantTasks.mockReturnValue({
        data: null,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('No tasks for this merchant.')).toBeInTheDocument()
    })
  })

  describe('rendering', () => {
    it('should display Tasks header', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Tasks')).toBeInTheDocument()
    })

    it('should display Add Task button', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /add task/i })).toBeInTheDocument()
    })

    it('should display task titles', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Follow up on payment issue')).toBeInTheDocument()
      expect(screen.getByText('Send onboarding documents')).toBeInTheDocument()
    })

    it('should display priority badges', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('high')).toBeInTheDocument()
      expect(screen.getByText('medium')).toBeInTheDocument()
    })

    it('should display status badges with formatting', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('pending')).toBeInTheDocument()
      expect(screen.getByText('in progress')).toBeInTheDocument()
    })

    it('should display task descriptions', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText(/Call merchant to follow up/)).toBeInTheDocument()
    })

    it('should display due dates', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getAllByText(/Due:/).length).toBeGreaterThan(0)
    })

    it('should display assigned user when available', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getAllByText(/Assigned: John Doe/).length).toBeGreaterThan(0)
    })

    it('should display checkbox for each task', () => {
      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      const checkboxes = screen.getAllByRole('checkbox')
      expect(checkboxes.length).toBe(tasksWithDetails.length)
    })

    it('should check checkbox for completed tasks', () => {
      const completedTasks = [{ ...tasksWithDetails[0], status: 'completed' }]
      mockUseMerchantTasks.mockReturnValue({
        data: completedTasks,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('checkbox')).toBeChecked()
    })

    it('should apply strikethrough to completed task titles', () => {
      const completedTasks = [{ ...tasksWithDetails[0], status: 'completed' }]
      mockUseMerchantTasks.mockReturnValue({
        data: completedTasks,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      const title = screen.getByText('Follow up on payment issue')
      expect(title).toHaveClass('line-through')
    })
  })

  describe('task without optional fields', () => {
    it('should handle task without description', () => {
      const tasksNoDesc = [{ ...tasksWithDetails[0], description: null }]
      mockUseMerchantTasks.mockReturnValue({
        data: tasksNoDesc,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Follow up on payment issue')).toBeInTheDocument()
    })

    it('should handle task without due date', () => {
      const tasksNoDue = [{ ...tasksWithDetails[0], due_date: null }]
      mockUseMerchantTasks.mockReturnValue({
        data: tasksNoDue,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByText(/Due:/)).not.toBeInTheDocument()
    })

    it('should handle task without assigned user', () => {
      const tasksNoUser = [{ ...tasksWithDetails[0], users: null }]
      mockUseMerchantTasks.mockReturnValue({
        data: tasksNoUser,
        isLoading: false,
      })

      render(<TasksTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByText(/Assigned:/)).not.toBeInTheDocument()
    })
  })
})
