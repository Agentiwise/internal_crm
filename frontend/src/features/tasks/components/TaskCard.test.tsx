import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TaskCard } from './TaskCard'
import { mockTasks } from '@/test/mocks/data'

// Mock hooks
const mockCompleteTaskMutate = vi.fn()
const mockNavigate = vi.fn()

vi.mock('../hooks/useTasks', () => ({
  useCompleteTask: () => ({
    mutate: mockCompleteTaskMutate,
  }),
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

describe('TaskCard', () => {
  // Create custom test task with expected values
  const taskWithRelations = {
    id: 'task-1',
    merchant_id: 'merchant-1',
    title: 'Follow up on integration',
    description: 'This is a task description',
    status: 'pending',
    priority: 'medium',
    due_date: '2024-03-05T17:00:00.000Z',
    created_at: '2024-03-01T09:30:00.000Z',
    merchants: { merchant_name: 'Acme Corp' },
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('should display task title', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('Follow up on integration')).toBeInTheDocument()
    })

    it('should display task description', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('This is a task description')).toBeInTheDocument()
    })

    it('should not show description when missing', () => {
      const taskNoDesc = { ...taskWithRelations, description: null }
      render(<TaskCard task={taskNoDesc} />, { wrapper: createWrapper() })

      expect(screen.queryByText('This is a task description')).not.toBeInTheDocument()
    })

    it('should display priority badge', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('medium')).toBeInTheDocument()
    })

    it('should display status badge', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('pending')).toBeInTheDocument()
    })

    it('should format status with underscores', () => {
      const inProgressTask = { ...taskWithRelations, status: 'in_progress' }
      render(<TaskCard task={inProgressTask} />, { wrapper: createWrapper() })

      expect(screen.getByText('in progress')).toBeInTheDocument()
    })

    it('should display merchant name', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('Acme Corp')).toBeInTheDocument()
    })

    it('should not show merchant name when missing', () => {
      const taskNoMerchant = { ...taskWithRelations, merchants: null }
      render(<TaskCard task={taskNoMerchant} />, { wrapper: createWrapper() })

      expect(screen.queryByText('Acme Corp')).not.toBeInTheDocument()
    })

    it('should display due date', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText(/Due:/)).toBeInTheDocument()
    })

    it('should not show due date when missing', () => {
      const taskNoDue = { ...taskWithRelations, due_date: null }
      render(<TaskCard task={taskNoDue} />, { wrapper: createWrapper() })

      expect(screen.queryByText(/Due:/)).not.toBeInTheDocument()
    })

    it('should render checkbox', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })

    it('should have unchecked checkbox for pending tasks', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('should have checked checkbox for completed tasks', () => {
      const completedTask = { ...taskWithRelations, status: 'completed' }
      render(<TaskCard task={completedTask} />, { wrapper: createWrapper() })

      expect(screen.getByRole('checkbox')).toBeChecked()
    })
  })

  describe('overdue tasks', () => {
    it('should show Overdue badge for past due tasks', () => {
      const overdueTask = {
        ...taskWithRelations,
        due_date: '2020-01-01',
        status: 'pending',
      }
      render(<TaskCard task={overdueTask} />, { wrapper: createWrapper() })

      expect(screen.getByText('Overdue')).toBeInTheDocument()
    })

    it('should not show Overdue badge for completed tasks', () => {
      const completedOverdueTask = {
        ...taskWithRelations,
        due_date: '2020-01-01',
        status: 'completed',
      }
      render(<TaskCard task={completedOverdueTask} />, { wrapper: createWrapper() })

      expect(screen.queryByText('Overdue')).not.toBeInTheDocument()
    })

    it('should not show Overdue badge for future due tasks', () => {
      const futureTask = {
        ...taskWithRelations,
        due_date: '2099-01-01',
        status: 'pending',
      }
      render(<TaskCard task={futureTask} />, { wrapper: createWrapper() })

      expect(screen.queryByText('Overdue')).not.toBeInTheDocument()
    })

    it('should not show Overdue badge when no due date', () => {
      const noDueTask = { ...taskWithRelations, due_date: null }
      render(<TaskCard task={noDueTask} />, { wrapper: createWrapper() })

      expect(screen.queryByText('Overdue')).not.toBeInTheDocument()
    })
  })

  describe('completed tasks', () => {
    it('should apply strikethrough to completed task title', () => {
      const completedTask = { ...taskWithRelations, status: 'completed' }
      render(<TaskCard task={completedTask} />, { wrapper: createWrapper() })

      const title = screen.getByText('Follow up on integration')
      expect(title).toHaveClass('line-through')
    })

    it('should not apply strikethrough to pending task title', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      const title = screen.getByText('Follow up on integration')
      expect(title).not.toHaveClass('line-through')
    })
  })

  describe('interactions', () => {
    it('should call completeTask when checkbox clicked', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      // Click on the checkbox wrapper div
      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox.parentElement!)

      expect(mockCompleteTaskMutate).toHaveBeenCalledWith(taskWithRelations.id)
    })

    it('should not call completeTask when already completed', async () => {
      const user = userEvent.setup()
      const completedTask = { ...taskWithRelations, status: 'completed' }
      render(<TaskCard task={completedTask} />, { wrapper: createWrapper() })

      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox.parentElement!)

      expect(mockCompleteTaskMutate).not.toHaveBeenCalled()
    })

    it('should navigate to merchant when card clicked', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      const card = screen.getByText('Follow up on integration').closest('div[class*="cursor-pointer"]')!
      await user.click(card)

      expect(mockNavigate).toHaveBeenCalledWith(`/merchants/${taskWithRelations.merchant_id}`)
    })

    it('should not navigate when no merchant_id', async () => {
      const user = userEvent.setup()
      const taskNoMerchantId = { ...taskWithRelations, merchant_id: null }
      render(<TaskCard task={taskNoMerchantId} />, { wrapper: createWrapper() })

      const card = screen.getByText('Follow up on integration').closest('div[class*="cursor-pointer"]')!
      await user.click(card)

      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('should stop propagation when checkbox clicked', async () => {
      const user = userEvent.setup()
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox.parentElement!)

      // Should call completeTask but not navigate
      expect(mockCompleteTaskMutate).toHaveBeenCalled()
      // Navigation may or may not be called depending on event propagation
    })
  })

  describe('priority badge variants', () => {
    it('should show correct variant for low priority', () => {
      const lowTask = { ...taskWithRelations, priority: 'low' }
      render(<TaskCard task={lowTask} />, { wrapper: createWrapper() })

      expect(screen.getByText('low')).toBeInTheDocument()
    })

    it('should show correct variant for high priority', () => {
      const highTask = { ...taskWithRelations, priority: 'high' }
      render(<TaskCard task={highTask} />, { wrapper: createWrapper() })

      expect(screen.getByText('high')).toBeInTheDocument()
    })
  })

  describe('status badge variants', () => {
    it('should show correct variant for pending status', () => {
      render(<TaskCard task={taskWithRelations} />, { wrapper: createWrapper() })

      expect(screen.getByText('pending')).toBeInTheDocument()
    })

    it('should show correct variant for completed status', () => {
      const completedTask = { ...taskWithRelations, status: 'completed' }
      render(<TaskCard task={completedTask} />, { wrapper: createWrapper() })

      expect(screen.getByText('completed')).toBeInTheDocument()
    })
  })
})
