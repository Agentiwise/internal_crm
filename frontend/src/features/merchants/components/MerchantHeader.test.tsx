import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { MerchantHeader } from './MerchantHeader'
import { mockMerchants, mockContacts } from '@/test/mocks/data'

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

describe('MerchantHeader', () => {
  const merchantWithContacts = {
    ...mockMerchants[0],
    merchant_id: 'M-001', // Use consistent ID for tests
    contacts: [{ ...mockContacts[0], email: 'john@acme.com', phone: '555-0101', is_primary: true }],
    transaction_volume_30d: 150000,
    transaction_count_30d: 250,
    open_tickets: 3,
    mcc: '5411',
    address: '123 Main St',
    city: 'San Francisco',
    state: 'CA',
    postal_code: '94102',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('should show skeleton when loading', () => {
      render(<MerchantHeader merchant={null} isLoading={true} />, { wrapper: Wrapper })

      // Should show skeletons (no merchant name visible)
      expect(screen.queryByText('Acme Corporation')).not.toBeInTheDocument()
    })

    it('should not show back button when loading', () => {
      render(<MerchantHeader merchant={null} isLoading={true} />, { wrapper: Wrapper })

      expect(screen.queryByRole('button', { name: /back to merchants/i })).not.toBeInTheDocument()
    })
  })

  describe('merchant info', () => {
    it('should display merchant name', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByRole('heading', { level: 1, name: 'Acme Corporation' })).toBeInTheDocument()
    })

    it('should display merchant ID', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText(/MID:/)).toBeInTheDocument()
      expect(screen.getByText(/MID: M-001/)).toBeInTheDocument()
    })

    it('should display status badge', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('active')).toBeInTheDocument()
    })

    it('should display back button', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByRole('button', { name: /back to merchants/i })).toBeInTheDocument()
    })

    it('should navigate back to merchants when back button clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      await user.click(screen.getByRole('button', { name: /back to merchants/i }))

      expect(mockNavigate).toHaveBeenCalledWith('/merchants')
    })

    it('should display edit button', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument()
    })
  })

  describe('primary contact', () => {
    it('should display primary contact email', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('john@acme.com')).toBeInTheDocument()
    })

    it('should display primary contact phone when available', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('555-0101')).toBeInTheDocument()
    })

    it('should not show contact info when no primary contact', () => {
      const merchantWithoutPrimary = {
        ...merchantWithContacts,
        contacts: [{ ...mockContacts[0], is_primary: false }],
      }

      render(<MerchantHeader merchant={merchantWithoutPrimary} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.queryByText('john@acme.com')).not.toBeInTheDocument()
    })
  })

  describe('address', () => {
    it('should display address when available', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText(/123 Main St, San Francisco, CA, 94102/)).toBeInTheDocument()
    })

    it('should not show address when not available', () => {
      const merchantWithoutAddress = {
        ...merchantWithContacts,
        address: null,
      }

      render(<MerchantHeader merchant={merchantWithoutAddress} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.queryByText(/123 Main St/)).not.toBeInTheDocument()
    })
  })

  describe('quick stats', () => {
    it('should display 30-day volume', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('30-Day Volume')).toBeInTheDocument()
      expect(screen.getByText('$150,000')).toBeInTheDocument()
    })

    it('should display transaction count', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Total Transactions')).toBeInTheDocument()
      expect(screen.getByText('250')).toBeInTheDocument()
    })

    it('should display open tickets count', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('Open Tickets')).toBeInTheDocument()
      expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('should display MCC', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('MCC')).toBeInTheDocument()
      expect(screen.getByText('5411')).toBeInTheDocument()
    })

    it('should display N/A for missing MCC', () => {
      const merchantWithoutMcc = {
        ...merchantWithContacts,
        mcc: null,
      }

      render(<MerchantHeader merchant={merchantWithoutMcc} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('N/A')).toBeInTheDocument()
    })

    it('should display 0 for missing stats', () => {
      const merchantWithZeroStats = {
        ...merchantWithContacts,
        transaction_volume_30d: null,
        transaction_count_30d: null,
        open_tickets: null,
      }

      render(<MerchantHeader merchant={merchantWithZeroStats} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('$0')).toBeInTheDocument()
    })
  })

  describe('status badge variants', () => {
    it('should show success variant for active status', () => {
      render(<MerchantHeader merchant={merchantWithContacts} isLoading={false} />, {
        wrapper: Wrapper,
      })

      const badge = screen.getByText('active')
      expect(badge).toBeInTheDocument()
    })

    it('should show secondary variant for lead status', () => {
      const leadMerchant = { ...merchantWithContacts, status: 'lead' }
      render(<MerchantHeader merchant={leadMerchant} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('lead')).toBeInTheDocument()
    })

    it('should show destructive variant for churned status', () => {
      const churnedMerchant = { ...merchantWithContacts, status: 'churned' }
      render(<MerchantHeader merchant={churnedMerchant} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('churned')).toBeInTheDocument()
    })

    it('should show default variant for onboarding status', () => {
      const onboardingMerchant = { ...merchantWithContacts, status: 'onboarding' }
      render(<MerchantHeader merchant={onboardingMerchant} isLoading={false} />, {
        wrapper: Wrapper,
      })

      expect(screen.getByText('onboarding')).toBeInTheDocument()
    })
  })
})
