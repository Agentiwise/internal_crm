import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TransactionsTab } from './TransactionsTab'

// Mock hooks
const mockUseMerchantTransactions = vi.fn()

vi.mock('../../hooks/useMerchants', () => ({
  useMerchantTransactions: (merchantId: string, page: number) =>
    mockUseMerchantTransactions(merchantId, page),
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

describe('TransactionsTab', () => {
  const merchantId = 'merchant-1'

  const mockTransactions = [
    {
      id: 'txn-1',
      transaction_id: 'TXN-001',
      transaction_date: '2024-03-01T10:00:00Z',
      transaction_type: 'sale',
      status: 'approved',
      amount: 15000, // in cents
      currency: 'USD',
      card_brand: 'Visa',
      card_last_four: '4242',
    },
    {
      id: 'txn-2',
      transaction_id: 'TXN-002',
      transaction_date: '2024-03-02T11:00:00Z',
      transaction_type: 'refund',
      status: 'refunded',
      amount: 5000,
      currency: 'USD',
      card_brand: 'Mastercard',
      card_last_four: '1234',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseMerchantTransactions.mockReturnValue({
      data: {
        data: mockTransactions,
        total_pages: 1,
      },
      isLoading: false,
    })
  })

  describe('loading state', () => {
    it('should show skeletons when loading', () => {
      mockUseMerchantTransactions.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      // Should not show header
      expect(screen.queryByText('Transaction History')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no transactions', () => {
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: [], total_pages: 0 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('No transactions found for this merchant.')).toBeInTheDocument()
    })
  })

  describe('rendering', () => {
    it('should display Transaction History header', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Transaction History')).toBeInTheDocument()
    })

    it('should display table headers', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Transaction ID')).toBeInTheDocument()
      expect(screen.getByText('Date')).toBeInTheDocument()
      expect(screen.getByText('Type')).toBeInTheDocument()
      expect(screen.getByText('Status')).toBeInTheDocument()
      expect(screen.getByText('Card')).toBeInTheDocument()
      expect(screen.getByText('Amount')).toBeInTheDocument()
    })

    it('should display transaction IDs', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('TXN-001')).toBeInTheDocument()
      expect(screen.getByText('TXN-002')).toBeInTheDocument()
    })

    it('should display transaction types', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('sale')).toBeInTheDocument()
      expect(screen.getByText('refund')).toBeInTheDocument()
    })

    it('should display status badges', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('approved')).toBeInTheDocument()
      expect(screen.getByText('refunded')).toBeInTheDocument()
    })

    it('should display card information', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText(/Visa \*\*\*\*4242/)).toBeInTheDocument()
      expect(screen.getByText(/Mastercard \*\*\*\*1234/)).toBeInTheDocument()
    })

    it('should display formatted amounts', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('$150')).toBeInTheDocument() // 15000 cents = $150
      expect(screen.getByText('$50')).toBeInTheDocument() // 5000 cents = $50
    })
  })

  describe('transaction without card info', () => {
    it('should handle transaction without card brand', () => {
      const txnNoCard = [{ ...mockTransactions[0], card_brand: null, card_last_four: null }]
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: txnNoCard, total_pages: 1 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByText(/Visa/)).not.toBeInTheDocument()
    })
  })

  describe('status variants', () => {
    it('should display declined status', () => {
      const declinedTxn = [{ ...mockTransactions[0], status: 'declined' }]
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: declinedTxn, total_pages: 1 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('declined')).toBeInTheDocument()
    })

    it('should display pending status', () => {
      const pendingTxn = [{ ...mockTransactions[0], status: 'pending' }]
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: pendingTxn, total_pages: 1 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('pending')).toBeInTheDocument()
    })

    it('should display chargeback status', () => {
      const chargebackTxn = [{ ...mockTransactions[0], status: 'chargeback' }]
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: chargebackTxn, total_pages: 1 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('chargeback')).toBeInTheDocument()
    })
  })

  describe('pagination', () => {
    it('should not show pagination for single page', () => {
      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument()
    })

    it('should show pagination for multiple pages', () => {
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: mockTransactions, total_pages: 3 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
    })

    it('should disable Previous on first page', () => {
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: mockTransactions, total_pages: 3 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    })

    it('should navigate to next page when clicked', async () => {
      const user = userEvent.setup()
      mockUseMerchantTransactions.mockReturnValue({
        data: { data: mockTransactions, total_pages: 3 },
        isLoading: false,
      })

      render(<TransactionsTab merchantId={merchantId} />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /next/i }))

      expect(mockUseMerchantTransactions).toHaveBeenLastCalledWith(merchantId, 2)
    })
  })
})
