import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import type { ReactNode } from 'react'
import { MainLayout } from './MainLayout'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

// Mock useAuth
const mockUseAuth = vi.fn()
vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}))

// Mock child components
vi.mock('./Sidebar', () => ({
  Sidebar: () => <div data-testid="sidebar">Sidebar</div>,
}))

vi.mock('./Header', () => ({
  Header: () => <div data-testid="header">Header</div>,
}))

function createTestWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return function TestWrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
      </QueryClientProvider>
    )
  }
}

function renderMainLayout(initialEntries: string[] = ['/']) {
  const Wrapper = createTestWrapper()
  return render(
    <Wrapper>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route element={<MainLayout />}>
            <Route path="/" element={<div data-testid="dashboard">Dashboard</div>} />
            <Route
              path="/merchants"
              element={<div data-testid="merchants">Merchants</div>}
            />
          </Route>
        </Routes>
      </MemoryRouter>
    </Wrapper>
  )
}

describe('MainLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('should show loading skeleton when loading', () => {
      mockUseAuth.mockReturnValue({
        session: null,
        loading: true,
      })

      renderMainLayout()

      // Should show skeleton loading
      expect(screen.queryByTestId('sidebar')).not.toBeInTheDocument()
      expect(screen.queryByTestId('header')).not.toBeInTheDocument()
    })
  })

  describe('unauthenticated state', () => {
    it('should redirect to login when not authenticated', () => {
      mockUseAuth.mockReturnValue({
        session: null,
        loading: false,
      })

      renderMainLayout()

      // Should show login page
      expect(screen.getByText('Login Page')).toBeInTheDocument()
      expect(screen.queryByTestId('sidebar')).not.toBeInTheDocument()
    })
  })

  describe('authenticated state', () => {
    it('should render layout with sidebar and header when authenticated', () => {
      mockUseAuth.mockReturnValue({
        session: { access_token: 'token', user: { id: 'user-id' } },
        loading: false,
      })

      renderMainLayout()

      expect(screen.getByTestId('sidebar')).toBeInTheDocument()
      expect(screen.getByTestId('header')).toBeInTheDocument()
    })

    it('should render outlet content when authenticated', () => {
      mockUseAuth.mockReturnValue({
        session: { access_token: 'token', user: { id: 'user-id' } },
        loading: false,
      })

      renderMainLayout(['/'])

      expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    })

    it('should render different routes', () => {
      mockUseAuth.mockReturnValue({
        session: { access_token: 'token', user: { id: 'user-id' } },
        loading: false,
      })

      renderMainLayout(['/merchants'])

      expect(screen.getByTestId('merchants')).toBeInTheDocument()
    })
  })

  describe('layout structure', () => {
    it('should have correct layout structure when authenticated', () => {
      mockUseAuth.mockReturnValue({
        session: { access_token: 'token', user: { id: 'user-id' } },
        loading: false,
      })

      const { container } = renderMainLayout()

      // Check for flex container
      const mainContainer = container.querySelector('.flex.h-screen')
      expect(mainContainer).toBeInTheDocument()
    })
  })
})
