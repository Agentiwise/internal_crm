import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'

// Mock useAuth
const mockIsRole = vi.fn()
vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({
    isRole: mockIsRole,
  }),
}))

function renderSidebar(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Sidebar />
    </MemoryRouter>
  )
}

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsRole.mockReturnValue(false)
  })

  describe('branding', () => {
    it('should display the app logo and title', () => {
      renderSidebar()

      expect(screen.getByText('Merchant CRM')).toBeInTheDocument()
    })

    it('should display version in footer', () => {
      renderSidebar()

      expect(screen.getByText(/merchant crm v1\.0/i)).toBeInTheDocument()
    })
  })

  describe('main navigation', () => {
    it('should render main navigation section header', () => {
      renderSidebar()

      expect(screen.getByText('Main')).toBeInTheDocument()
    })

    it('should render Dashboard link', () => {
      renderSidebar()

      const dashboardLink = screen.getByRole('link', { name: /dashboard/i })
      expect(dashboardLink).toBeInTheDocument()
      expect(dashboardLink).toHaveAttribute('href', '/')
    })

    it('should render Merchants link', () => {
      renderSidebar()

      const merchantsLink = screen.getByRole('link', { name: /merchants/i })
      expect(merchantsLink).toBeInTheDocument()
      expect(merchantsLink).toHaveAttribute('href', '/merchants')
    })

    it('should render Tickets link', () => {
      renderSidebar()

      const ticketsLink = screen.getByRole('link', { name: /tickets/i })
      expect(ticketsLink).toBeInTheDocument()
      expect(ticketsLink).toHaveAttribute('href', '/tickets')
    })

    it('should render My Tasks link', () => {
      renderSidebar()

      const tasksLink = screen.getByRole('link', { name: /my tasks/i })
      expect(tasksLink).toBeInTheDocument()
      expect(tasksLink).toHaveAttribute('href', '/tasks')
    })
  })

  describe('admin navigation - non-ops user', () => {
    beforeEach(() => {
      mockIsRole.mockReturnValue(false)
    })

    it('should not render Admin section for non-ops users', () => {
      renderSidebar()

      expect(screen.queryByText('Admin')).not.toBeInTheDocument()
    })

    it('should not render Users link for non-ops users', () => {
      renderSidebar()

      expect(screen.queryByRole('link', { name: /users/i })).not.toBeInTheDocument()
    })

    it('should not render Settings link for non-ops users', () => {
      renderSidebar()

      expect(screen.queryByRole('link', { name: /settings/i })).not.toBeInTheDocument()
    })
  })

  describe('admin navigation - ops user', () => {
    beforeEach(() => {
      mockIsRole.mockImplementation((role: string) => role === 'ops')
    })

    it('should render Admin section for ops users', () => {
      renderSidebar()

      expect(screen.getByText('Admin')).toBeInTheDocument()
    })

    it('should render Users link for ops users', () => {
      renderSidebar()

      const usersLink = screen.getByRole('link', { name: /users/i })
      expect(usersLink).toBeInTheDocument()
      expect(usersLink).toHaveAttribute('href', '/users')
    })

    it('should render Settings link for ops users', () => {
      renderSidebar()

      const settingsLink = screen.getByRole('link', { name: /settings/i })
      expect(settingsLink).toBeInTheDocument()
      expect(settingsLink).toHaveAttribute('href', '/settings')
    })
  })

  describe('active link styling', () => {
    it('should highlight the active Dashboard link', () => {
      renderSidebar(['/'])

      const dashboardLink = screen.getByRole('link', { name: /dashboard/i })
      expect(dashboardLink).toHaveClass('bg-primary')
    })

    it('should highlight the active Merchants link', () => {
      renderSidebar(['/merchants'])

      const merchantsLink = screen.getByRole('link', { name: /merchants/i })
      expect(merchantsLink).toHaveClass('bg-primary')
    })

    it('should highlight the active Tickets link', () => {
      renderSidebar(['/tickets'])

      const ticketsLink = screen.getByRole('link', { name: /tickets/i })
      expect(ticketsLink).toHaveClass('bg-primary')
    })

    it('should not highlight inactive links', () => {
      renderSidebar(['/'])

      const merchantsLink = screen.getByRole('link', { name: /merchants/i })
      expect(merchantsLink).not.toHaveClass('bg-primary')
    })
  })

  describe('navigation structure', () => {
    it('should render all main nav items for all users', () => {
      mockIsRole.mockReturnValue(false)
      renderSidebar()

      // 4 main nav items
      expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /merchants/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /tickets/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /my tasks/i })).toBeInTheDocument()
    })

    it('should render 6 nav items for ops users', () => {
      mockIsRole.mockImplementation((role: string) => role === 'ops')
      renderSidebar()

      const links = screen.getAllByRole('link')
      expect(links).toHaveLength(6) // 4 main + 2 admin
    })
  })
})
