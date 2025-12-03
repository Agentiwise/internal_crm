import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MerchantDetail } from './MerchantDetail'
import { mockMerchants } from '@/test/mocks/data'
import { TooltipProvider } from '@/shared/components/ui/tooltip'

// Mock hooks
const mockUseMerchant = vi.fn()

vi.mock('./hooks/useMerchants', () => ({
  useMerchant: (id: string | undefined) => mockUseMerchant(id),
}))

// Mock child components
vi.mock('./components/MerchantHeader', () => ({
  MerchantHeader: ({ merchant, isLoading }: { merchant: any; isLoading: boolean }) => (
    <div data-testid="merchant-header">
      {isLoading ? 'Loading...' : merchant?.merchant_name}
    </div>
  ),
}))

vi.mock('./components/tabs/ActivitiesTab', () => ({
  ActivitiesTab: ({ merchantId }: { merchantId: string }) => (
    <div data-testid="activities-tab">Activities for {merchantId}</div>
  ),
}))

vi.mock('./components/tabs/TicketsTab', () => ({
  TicketsTab: ({ merchantId }: { merchantId: string }) => (
    <div data-testid="tickets-tab">Tickets for {merchantId}</div>
  ),
}))

vi.mock('./components/tabs/TransactionsTab', () => ({
  TransactionsTab: ({ merchantId }: { merchantId: string }) => (
    <div data-testid="transactions-tab">Transactions for {merchantId}</div>
  ),
}))

vi.mock('./components/tabs/TasksTab', () => ({
  TasksTab: ({ merchantId }: { merchantId: string }) => (
    <div data-testid="tasks-tab">Tasks for {merchantId}</div>
  ),
}))

vi.mock('./components/tabs/ContactsTab', () => ({
  ContactsTab: ({ contacts }: { contacts: any[] }) => (
    <div data-testid="contacts-tab">Contacts: {contacts.length}</div>
  ),
}))

function createWrapper(merchantId: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[`/merchants/${merchantId}`]}>
          <TooltipProvider>
            <Routes>
              <Route path="/merchants/:merchantId" element={children} />
            </Routes>
          </TooltipProvider>
        </MemoryRouter>
      </QueryClientProvider>
    )
  }
}

describe('MerchantDetail', () => {
  const merchantId = mockMerchants[0].id

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseMerchant.mockReturnValue({
      data: { ...mockMerchants[0], contacts: [{ id: '1', name: 'Contact 1' }] },
      isLoading: false,
    })
  })

  describe('rendering', () => {
    it('should render merchant header', () => {
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      expect(screen.getByTestId('merchant-header')).toBeInTheDocument()
      expect(screen.getByText('Acme Corporation')).toBeInTheDocument()
    })

    it('should render tabs', () => {
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      expect(screen.getByRole('tab', { name: /activities/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /tickets/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /transactions/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /tasks/i })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: /contacts/i })).toBeInTheDocument()
    })

    it('should show activities tab by default', () => {
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      expect(screen.getByTestId('activities-tab')).toBeInTheDocument()
      expect(screen.getByText(`Activities for ${merchantId}`)).toBeInTheDocument()
    })

    it('should pass loading state to header', () => {
      mockUseMerchant.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      expect(screen.getByTestId('merchant-header')).toHaveTextContent('Loading...')
    })
  })

  describe('tab navigation', () => {
    it('should switch to tickets tab when clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /tickets/i }))

      await waitFor(() => {
        expect(screen.getByTestId('tickets-tab')).toBeInTheDocument()
      })
    })

    it('should switch to transactions tab when clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /transactions/i }))

      await waitFor(() => {
        expect(screen.getByTestId('transactions-tab')).toBeInTheDocument()
      })
    })

    it('should switch to tasks tab when clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /tasks/i }))

      await waitFor(() => {
        expect(screen.getByTestId('tasks-tab')).toBeInTheDocument()
      })
    })

    it('should switch to contacts tab when clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /contacts/i }))

      await waitFor(() => {
        expect(screen.getByTestId('contacts-tab')).toBeInTheDocument()
      })
    })
  })

  describe('data fetching', () => {
    it('should call useMerchant with merchantId from URL', () => {
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      expect(mockUseMerchant).toHaveBeenCalledWith(merchantId)
    })

    it('should pass contacts to ContactsTab', async () => {
      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /contacts/i }))

      await waitFor(() => {
        expect(screen.getByText('Contacts: 1')).toBeInTheDocument()
      })
    })

    it('should pass empty contacts array when merchant has no contacts', async () => {
      mockUseMerchant.mockReturnValue({
        data: { ...mockMerchants[0], contacts: undefined },
        isLoading: false,
      })

      const user = userEvent.setup()
      render(<MerchantDetail />, { wrapper: createWrapper(merchantId) })

      await user.click(screen.getByRole('tab', { name: /contacts/i }))

      await waitFor(() => {
        expect(screen.getByText('Contacts: 0')).toBeInTheDocument()
      })
    })
  })
})
