import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { MerchantTable } from './MerchantTable'
import { mockMerchantSummaries } from '@/test/mocks/data'

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function Wrapper({ children }: { children: ReactNode }) {
  return <MemoryRouter>{children}</MemoryRouter>
}

// Create local test data with consistent values
const testMerchantSummaries = [
  {
    ...mockMerchantSummaries[0],
    merchant_id: 'M-001',
    status: 'active',
    sales_rep_name: 'Jane Sales',
  },
  {
    ...mockMerchantSummaries[1],
    merchant_id: 'M-002',
    status: 'onboarding',
    sales_rep_name: 'Jane Sales',
  },
]

describe('MerchantTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('should show skeleton loaders when loading', () => {
      render(<MerchantTable merchants={undefined} isLoading={true} />, { wrapper: Wrapper })

      // Should not show table content
      expect(screen.queryByText('Acme Corporation')).not.toBeInTheDocument()
    })

    it('should not show table headers when loading', () => {
      render(<MerchantTable merchants={undefined} isLoading={true} />, { wrapper: Wrapper })

      expect(screen.queryByText('Merchant')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no merchants', () => {
      render(<MerchantTable merchants={[]} isLoading={false} />, { wrapper: Wrapper })

      expect(screen.getByText('No merchants found.')).toBeInTheDocument()
    })

    it('should show empty message when merchants is undefined', () => {
      render(<MerchantTable merchants={undefined} isLoading={false} />, { wrapper: Wrapper })

      expect(screen.getByText('No merchants found.')).toBeInTheDocument()
    })
  })

  describe('table headers', () => {
    it('should display all table headers', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Merchant')).toBeInTheDocument()
      expect(screen.getByText('Status')).toBeInTheDocument()
      expect(screen.getByText('Sales Rep')).toBeInTheDocument()
      expect(screen.getByText('30d Volume')).toBeInTheDocument()
      expect(screen.getByText('Open Tickets')).toBeInTheDocument()
      expect(screen.getByText('Last Activity')).toBeInTheDocument()
    })
  })

  describe('merchant rows', () => {
    it('should display merchant names', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Acme Corporation')).toBeInTheDocument()
      expect(screen.getByText('Global Trading Co')).toBeInTheDocument()
    })

    it('should display merchant IDs', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('M-001')).toBeInTheDocument()
      expect(screen.getByText('M-002')).toBeInTheDocument()
    })

    it('should display status badges', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('active')).toBeInTheDocument()
      expect(screen.getByText('onboarding')).toBeInTheDocument()
    })

    it('should display sales rep names', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getAllByText('Jane Sales')).toHaveLength(2)
    })

    it('should display Unassigned for merchants without sales rep', () => {
      const merchantsWithoutRep = [
        { ...mockMerchantSummaries[0], sales_rep_name: null },
      ]
      render(<MerchantTable merchants={merchantsWithoutRep} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Unassigned')).toBeInTheDocument()
    })

    it('should display formatted volume', () => {
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      // Volume from testMerchantSummaries comes from mockMerchantSummaries
      expect(screen.getByText('$125,000')).toBeInTheDocument()
    })

    it('should display open tickets count', () => {
      const merchantsWithTickets = [
        { ...mockMerchantSummaries[0], open_tickets: 5 },
      ]
      render(<MerchantTable merchants={merchantsWithTickets} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('5')).toBeInTheDocument()
    })

    it('should display 0 for merchants with no open tickets', () => {
      const merchantsNoTickets = [
        { ...mockMerchantSummaries[0], open_tickets: 0 },
      ]
      render(<MerchantTable merchants={merchantsNoTickets} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('should display No activity for merchants without last activity', () => {
      const merchantsNoActivity = [
        { ...mockMerchantSummaries[0], last_activity_at: null },
      ]
      render(<MerchantTable merchants={merchantsNoActivity} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('No activity')).toBeInTheDocument()
    })
  })

  describe('row click navigation', () => {
    it('should navigate to merchant detail when row is clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantTable merchants={testMerchantSummaries} isLoading={false} />, {
        wrapper: Wrapper,
      })

      const row = screen.getByText('Acme Corporation').closest('tr')!
      await user.click(row)

      expect(mockNavigate).toHaveBeenCalledWith(`/merchants/${testMerchantSummaries[0].id}`)
    })
  })

  describe('status badge variants', () => {
    it('should handle unknown status', () => {
      const merchantsUnknownStatus = [
        { ...mockMerchantSummaries[0], status: 'unknown' },
      ]
      render(<MerchantTable merchants={merchantsUnknownStatus} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('unknown')).toBeInTheDocument()
    })

    it('should handle null status', () => {
      const merchantsNullStatus = [
        { ...mockMerchantSummaries[0], status: null },
      ]
      render(<MerchantTable merchants={merchantsNullStatus as any} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Unknown')).toBeInTheDocument()
    })
  })
})
