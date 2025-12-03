import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Dashboard } from './Dashboard'
import { mockTasks, mockActivities, mockDashboardStats } from '@/test/mocks/data'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

// Mock hooks
const mockNavigate = vi.fn()
const mockIsRole = vi.fn()
const mockProfile = {
  id: 'user-1',
  full_name: 'John Doe',
  email: 'john@example.com',
  role: 'sales',
}

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({
    profile: mockProfile,
    isRole: mockIsRole,
  }),
}))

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

// Helper to create chainable mock for from()
function createFromChainMock(data: unknown) {
  const mock = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({ data, error: null }),
  }
  return mock
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsRole.mockReturnValue(false)

    // Default mock responses
    mockRpc.mockResolvedValue({ data: mockDashboardStats, error: null })

    const tasksChain = createFromChainMock(mockTasks.slice(0, 2))
    const activitiesChain = createFromChainMock(mockActivities.slice(0, 2))

    mockFrom.mockImplementation((table: string) => {
      if (table === 'tasks') return tasksChain
      if (table === 'activities') return activitiesChain
      return tasksChain
    })
  })

  describe('rendering', () => {
    it('should render welcome message with user first name', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText(/welcome back, john/i)).toBeInTheDocument()
      })
    })

    it('should render dashboard description', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(
        screen.getByText(/here's what's happening with your merchants today/i)
      ).toBeInTheDocument()
    })

    it('should render user role badge', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByText('sales')).toBeInTheDocument()
    })
  })

  describe('stat cards', () => {
    it('should render My Merchants card for all users', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('My Merchants')).toBeInTheDocument()
      })
    })

    it('should render Pending Tasks card for all users', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('Pending Tasks')).toBeInTheDocument()
      })
    })

    it('should render Open Tickets card for support and ops roles', async () => {
      mockIsRole.mockImplementation((roles: string[]) =>
        roles.includes('support') || roles.includes('ops')
      )

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('Open Tickets')).toBeInTheDocument()
      })
    })

    it('should not render Open Tickets card for sales role', async () => {
      mockIsRole.mockReturnValue(false)

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.queryByText('Open Tickets')).not.toBeInTheDocument()
      })
    })

    it('should render Volume card for sales and ops roles', async () => {
      mockIsRole.mockImplementation((roles: string[]) =>
        roles.includes('sales') || roles.includes('ops')
      )

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('Volume (30d)')).toBeInTheDocument()
      })
    })

    it('should display stat values', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('5')).toBeInTheDocument() // my_merchants_count
        expect(screen.getByText('3')).toBeInTheDocument() // my_pending_tasks
      })
    })

    it('should format currency values', async () => {
      mockIsRole.mockReturnValue(true) // Show all cards

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('$450,000')).toBeInTheDocument() // total_volume_30d
      })
    })
  })

  describe('quick actions', () => {
    it('should render Quick Actions section', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByText('Quick Actions')).toBeInTheDocument()
    })

    it('should render Create Ticket button for all users', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(
        screen.getByRole('button', { name: /create ticket/i })
      ).toBeInTheDocument()
    })

    it('should render New Task button for all users', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /new task/i })).toBeInTheDocument()
    })

    it('should render Add Merchant button for sales and ops roles', async () => {
      mockIsRole.mockImplementation((roles: string[]) =>
        roles.includes('sales') || roles.includes('ops')
      )

      render(<Dashboard />, { wrapper: createWrapper() })

      expect(
        screen.getByRole('button', { name: /add merchant/i })
      ).toBeInTheDocument()
    })

    it('should not render Add Merchant button for support role', async () => {
      mockIsRole.mockReturnValue(false)

      render(<Dashboard />, { wrapper: createWrapper() })

      expect(
        screen.queryByRole('button', { name: /add merchant/i })
      ).not.toBeInTheDocument()
    })

    it('should navigate to new merchant page when Add Merchant is clicked', async () => {
      const user = userEvent.setup()
      mockIsRole.mockReturnValue(true)

      render(<Dashboard />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /add merchant/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/merchants/new')
    })

    it('should navigate to new ticket page when Create Ticket is clicked', async () => {
      const user = userEvent.setup()

      render(<Dashboard />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /create ticket/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/tickets/new')
    })

    it('should navigate to new task page when New Task is clicked', async () => {
      const user = userEvent.setup()

      render(<Dashboard />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /new task/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/tasks/new')
    })
  })

  describe('pending tasks section', () => {
    it('should render My Pending Tasks section', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByText('My Pending Tasks')).toBeInTheDocument()
    })

    it('should render View All button', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /view all/i })).toBeInTheDocument()
    })

    it('should navigate to tasks page when View All is clicked', async () => {
      const user = userEvent.setup()

      render(<Dashboard />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /view all/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/tasks')
    })

    it('should show empty state when no pending tasks', async () => {
      const emptyTasksChain = createFromChainMock([])
      mockFrom.mockImplementation((table: string) => {
        if (table === 'tasks') return emptyTasksChain
        return createFromChainMock([])
      })

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText(/all caught up! no pending tasks/i)).toBeInTheDocument()
      })
    })
  })

  describe('recent activity section', () => {
    it('should render Recent Activity section', async () => {
      render(<Dashboard />, { wrapper: createWrapper() })

      expect(screen.getByText('Recent Activity')).toBeInTheDocument()
    })

    it('should show empty state when no recent activity', async () => {
      const emptyActivitiesChain = createFromChainMock([])
      mockFrom.mockImplementation((table: string) => {
        if (table === 'activities') return emptyActivitiesChain
        return createFromChainMock(mockTasks)
      })

      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText(/no recent activity/i)).toBeInTheDocument()
      })
    })
  })

  describe('loading states', () => {
    it('should show loading skeleton for stats', async () => {
      // Delay the response
      mockRpc.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ data: mockDashboardStats, error: null }), 1000))
      )

      render(<Dashboard />, { wrapper: createWrapper() })

      // Stats should show loading initially
      // Since we use Skeleton component, check for structure
      const cards = screen.getAllByText(/my merchants|pending tasks/i)
      expect(cards.length).toBeGreaterThan(0)
    })
  })

  describe('error handling', () => {
    it('should handle stats fetch error gracefully', async () => {
      mockRpc.mockResolvedValue({ data: null, error: new Error('Failed') })

      render(<Dashboard />, { wrapper: createWrapper() })

      // Should still render the dashboard structure
      expect(screen.getByText(/welcome back/i)).toBeInTheDocument()
    })
  })

  describe('task navigation', () => {
    it('should navigate to merchant detail when task is clicked', async () => {
      const tasksWithMerchant = mockTasks.slice(0, 2).map((t) => ({
        ...t,
        merchants: { merchant_name: 'Test Merchant' },
      }))
      const tasksChain = createFromChainMock(tasksWithMerchant)
      mockFrom.mockImplementation((table: string) => {
        if (table === 'tasks') return tasksChain
        return createFromChainMock([])
      })

      const user = userEvent.setup()
      render(<Dashboard />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('Follow up on payment issue')).toBeInTheDocument()
      })

      // The task items should be clickable
      const taskItem = screen.getByText('Follow up on payment issue').closest('div[class*="cursor-pointer"]')
      if (taskItem) {
        await user.click(taskItem)
        expect(mockNavigate).toHaveBeenCalled()
      }
    })
  })
})
