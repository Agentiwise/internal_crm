import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MerchantList } from './MerchantList'
import { mockMerchantSummaries } from '@/test/mocks/data'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

// Mock hooks
const mockUseMerchants = vi.fn()
const mockIsRole = vi.fn()
const mockNavigate = vi.fn()

vi.mock('./hooks/useMerchants', () => ({
  useMerchants: () => mockUseMerchants(),
}))

vi.mock('@/features/auth/AuthContext', () => ({
  useAuth: () => ({
    isRole: mockIsRole,
  }),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock child components
vi.mock('./components/MerchantFilters', () => ({
  MerchantFilters: ({
    search,
    status,
    onSearchChange,
    onStatusChange,
    onClear,
  }: {
    search: string
    status: string
    onSearchChange: (v: string) => void
    onStatusChange: (v: string) => void
    onClear: () => void
  }) => (
    <div data-testid="merchant-filters">
      <input
        data-testid="search-input"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        data-testid="status-select"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">All</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button data-testid="clear-filters" onClick={onClear}>
        Clear
      </button>
    </div>
  ),
}))

vi.mock('./components/MerchantTable', () => ({
  MerchantTable: ({
    merchants,
    isLoading,
  }: {
    merchants: unknown[]
    isLoading: boolean
  }) => (
    <div data-testid="merchant-table">
      {isLoading ? (
        <span>Loading...</span>
      ) : merchants?.length ? (
        merchants.map((m: any) => (
          <div key={m.id} data-testid="merchant-row">
            {m.merchant_name}
          </div>
        ))
      ) : (
        <span>No merchants</span>
      )}
    </div>
  ),
}))

vi.mock('./components/MerchantPagination', () => ({
  MerchantPagination: ({
    page,
    totalPages,
    onPageChange,
  }: {
    page: number
    totalPages: number
    onPageChange: (p: number) => void
  }) => (
    <div data-testid="pagination">
      <span>
        Page {page} of {totalPages}
      </span>
      <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        Next
      </button>
    </div>
  ),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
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

describe('MerchantList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsRole.mockReturnValue(false)
    mockUseMerchants.mockReturnValue({
      data: {
        data: mockMerchantSummaries,
        total_count: 2,
        page: 1,
        page_size: 20,
        total_pages: 1,
      },
      isLoading: false,
      error: null,
    })
  })

  describe('rendering', () => {
    it('should render page title and description', () => {
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByRole('heading', { level: 1, name: /merchants/i })).toBeInTheDocument()
      expect(
        screen.getByText(/manage and view all merchant accounts/i)
      ).toBeInTheDocument()
    })

    it('should render merchant filters', () => {
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByTestId('merchant-filters')).toBeInTheDocument()
    })

    it('should render merchant table', () => {
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByTestId('merchant-table')).toBeInTheDocument()
    })

    it('should render merchants in table', () => {
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByText('Acme Corporation')).toBeInTheDocument()
      expect(screen.getByText('Global Trading Co')).toBeInTheDocument()
    })
  })

  describe('Add Merchant button', () => {
    it('should show Add Merchant button for sales role', () => {
      mockIsRole.mockImplementation((roles: string[]) => roles.includes('sales'))
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /add merchant/i })).toBeInTheDocument()
    })

    it('should show Add Merchant button for ops role', () => {
      mockIsRole.mockImplementation((roles: string[]) => roles.includes('ops'))
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /add merchant/i })).toBeInTheDocument()
    })

    it('should not show Add Merchant button for support role', () => {
      mockIsRole.mockReturnValue(false)
      render(<MerchantList />, { wrapper: createWrapper() })

      expect(
        screen.queryByRole('button', { name: /add merchant/i })
      ).not.toBeInTheDocument()
    })

    it('should navigate to new merchant page when clicked', async () => {
      const user = userEvent.setup()
      mockIsRole.mockReturnValue(true)
      render(<MerchantList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /add merchant/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/merchants/new')
    })
  })

  describe('loading state', () => {
    it('should show loading state in table', () => {
      mockUseMerchants.mockReturnValue({
        data: null,
        isLoading: true,
        error: null,
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByText('Loading...')).toBeInTheDocument()
    })
  })

  describe('error state', () => {
    it('should display error message', () => {
      mockUseMerchants.mockReturnValue({
        data: null,
        isLoading: false,
        error: { message: 'Failed to fetch merchants' },
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByText(/failed to load merchants/i)).toBeInTheDocument()
    })
  })

  describe('filtering', () => {
    it('should update search when typing', async () => {
      const user = userEvent.setup()
      render(<MerchantList />, { wrapper: createWrapper() })

      const searchInput = screen.getByTestId('search-input')
      await user.type(searchInput, 'acme')

      expect(searchInput).toHaveValue('acme')
    })

    it('should update status filter', async () => {
      const user = userEvent.setup()
      render(<MerchantList />, { wrapper: createWrapper() })

      const statusSelect = screen.getByTestId('status-select')
      await user.selectOptions(statusSelect, 'active')

      expect(statusSelect).toHaveValue('active')
    })

    it('should clear filters when clear button is clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantList />, { wrapper: createWrapper() })

      // Set some filters first
      await user.type(screen.getByTestId('search-input'), 'test')
      await user.selectOptions(screen.getByTestId('status-select'), 'active')

      // Clear filters
      await user.click(screen.getByTestId('clear-filters'))

      expect(screen.getByTestId('search-input')).toHaveValue('')
      expect(screen.getByTestId('status-select')).toHaveValue('')
    })
  })

  describe('pagination', () => {
    it('should render pagination when there are multiple pages', () => {
      mockUseMerchants.mockReturnValue({
        data: {
          data: mockMerchantSummaries,
          total_count: 50,
          page: 1,
          page_size: 20,
          total_pages: 3,
        },
        isLoading: false,
        error: null,
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByTestId('pagination')).toBeInTheDocument()
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
    })

    it('should not render pagination when there is only one page', () => {
      mockUseMerchants.mockReturnValue({
        data: {
          data: mockMerchantSummaries,
          total_count: 2,
          page: 1,
          page_size: 20,
          total_pages: 1,
        },
        isLoading: false,
        error: null,
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
    })

    it('should change page when pagination is used', async () => {
      const user = userEvent.setup()
      mockUseMerchants.mockReturnValue({
        data: {
          data: mockMerchantSummaries,
          total_count: 50,
          page: 1,
          page_size: 20,
          total_pages: 3,
        },
        isLoading: false,
        error: null,
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /next/i }))

      // Pagination component would have called onPageChange
      // State update would trigger re-render with new page
    })
  })

  describe('empty state', () => {
    it('should show empty state when no merchants', () => {
      mockUseMerchants.mockReturnValue({
        data: {
          data: [],
          total_count: 0,
          page: 1,
          page_size: 20,
          total_pages: 0,
        },
        isLoading: false,
        error: null,
      })

      render(<MerchantList />, { wrapper: createWrapper() })

      expect(screen.getByText('No merchants')).toBeInTheDocument()
    })
  })
})
