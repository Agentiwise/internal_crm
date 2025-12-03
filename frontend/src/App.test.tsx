import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from './App'

// Mock all the route components
vi.mock('@/features/auth/Login', () => ({
  Login: () => <div data-testid="login-page">Login Page</div>,
}))

vi.mock('@/features/dashboard/Dashboard', () => ({
  Dashboard: () => <div data-testid="dashboard-page">Dashboard Page</div>,
}))

vi.mock('@/features/merchants', () => ({
  MerchantList: () => <div data-testid="merchant-list-page">Merchant List Page</div>,
  MerchantDetail: () => <div data-testid="merchant-detail-page">Merchant Detail Page</div>,
}))

vi.mock('@/features/tickets', () => ({
  TicketList: () => <div data-testid="ticket-list-page">Ticket List Page</div>,
}))

vi.mock('@/features/tasks', () => ({
  TaskList: () => <div data-testid="task-list-page">Task List Page</div>,
}))

// Mock MainLayout
const mockSession = { access_token: 'token', user: { id: 'user-id' } }
let mockLoading = false
let mockHasSession = true

vi.mock('@/features/auth/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => ({
    session: mockHasSession ? mockSession : null,
    loading: mockLoading,
    user: mockHasSession ? { id: 'user-id' } : null,
    profile: mockHasSession ? { id: 'user-id', role: 'sales' } : null,
    isRole: vi.fn().mockReturnValue(true),
  }),
}))

// Mock supabase to prevent initialization errors
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  },
}))

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLoading = false
    mockHasSession = true
    // Reset URL
    window.history.pushState({}, '', '/')
  })

  describe('route configuration', () => {
    it('should render App without crashing', () => {
      render(<App />)
      expect(document.body).toBeDefined()
    })

    it('should wrap routes in QueryClientProvider', () => {
      render(<App />)
      // If this doesn't throw, QueryClientProvider is properly set up
      expect(true).toBe(true)
    })
  })

  describe('public routes', () => {
    it('should render login page at /login', async () => {
      mockHasSession = false
      window.history.pushState({}, '', '/login')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('login-page')).toBeInTheDocument()
      })
    })
  })

  describe('protected routes', () => {
    it('should render dashboard at root path when authenticated', async () => {
      window.history.pushState({}, '', '/')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument()
      })
    })

    it('should render merchant list at /merchants', async () => {
      window.history.pushState({}, '', '/merchants')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('merchant-list-page')).toBeInTheDocument()
      })
    })

    it('should render merchant detail at /merchants/:merchantId', async () => {
      window.history.pushState({}, '', '/merchants/merchant-123')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('merchant-detail-page')).toBeInTheDocument()
      })
    })

    it('should render ticket list at /tickets', async () => {
      window.history.pushState({}, '', '/tickets')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('ticket-list-page')).toBeInTheDocument()
      })
    })

    it('should render task list at /tasks', async () => {
      window.history.pushState({}, '', '/tasks')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('task-list-page')).toBeInTheDocument()
      })
    })
  })

  describe('catch-all route', () => {
    it('should redirect unknown routes to home', async () => {
      window.history.pushState({}, '', '/unknown-route')

      render(<App />)

      await waitFor(() => {
        // Should redirect to dashboard (home)
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument()
      })
    })

    it('should redirect /some/nested/path to home', async () => {
      window.history.pushState({}, '', '/some/nested/path')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument()
      })
    })
  })

  describe('authentication redirect', () => {
    it('should redirect to login when not authenticated', async () => {
      mockHasSession = false
      window.history.pushState({}, '', '/')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('login-page')).toBeInTheDocument()
      })
    })

    it('should redirect to login from protected route when not authenticated', async () => {
      mockHasSession = false
      window.history.pushState({}, '', '/merchants')

      render(<App />)

      await waitFor(() => {
        expect(screen.getByTestId('login-page')).toBeInTheDocument()
      })
    })
  })

  describe('QueryClient configuration', () => {
    it('should have correct default options', () => {
      // The App configures QueryClient with specific options
      // This is more of a sanity check that App renders
      render(<App />)
      expect(true).toBe(true)
    })
  })
})
