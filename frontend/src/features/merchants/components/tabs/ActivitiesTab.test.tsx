import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ActivitiesTab } from './ActivitiesTab'
import { mockActivities } from '@/test/mocks/data'

// Mock hooks
const mockUseMerchantActivities = vi.fn()

vi.mock('../../hooks/useMerchants', () => ({
  useMerchantActivities: (merchantId: string, page: number) =>
    mockUseMerchantActivities(merchantId, page),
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

describe('ActivitiesTab', () => {
  const merchantId = 'merchant-1'

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseMerchantActivities.mockReturnValue({
      data: {
        data: mockActivities,
        total_pages: 1,
      },
      isLoading: false,
    })
  })

  describe('loading state', () => {
    it('should show skeletons when loading', () => {
      mockUseMerchantActivities.mockReturnValue({
        data: null,
        isLoading: true,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      // Should not show activities content
      expect(screen.queryByText('Activity Timeline')).not.toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('should show empty message when no activities', () => {
      mockUseMerchantActivities.mockReturnValue({
        data: { data: [], total_pages: 0 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('No activities recorded yet.')).toBeInTheDocument()
    })
  })

  describe('rendering', () => {
    it('should display Activity Timeline header', () => {
      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Activity Timeline')).toBeInTheDocument()
    })

    it('should display Add Activity button', () => {
      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /add activity/i })).toBeInTheDocument()
    })

    it('should display activity subjects', () => {
      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Initial contact')).toBeInTheDocument()
      expect(screen.getByText('Follow-up call')).toBeInTheDocument()
    })

    it('should display activity type badges', () => {
      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Note')).toBeInTheDocument()
      expect(screen.getByText('Call')).toBeInTheDocument()
    })

    it('should display activity creator name or System', () => {
      const activitiesWithCreator = [
        { ...mockActivities[0], created_by_name: 'John Doe' },
        { ...mockActivities[1], created_by_name: null },
      ]
      mockUseMerchantActivities.mockReturnValue({
        data: { data: activitiesWithCreator, total_pages: 1 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('John Doe')).toBeInTheDocument()
      expect(screen.getByText('System')).toBeInTheDocument()
    })

    it('should display activity body when present', () => {
      const activitiesWithBody = [
        { ...mockActivities[0], body: 'This is the activity body' },
      ]
      mockUseMerchantActivities.mockReturnValue({
        data: { data: activitiesWithBody, total_pages: 1 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('This is the activity body')).toBeInTheDocument()
    })
  })

  describe('pagination', () => {
    it('should not show pagination for single page', () => {
      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument()
    })

    it('should show pagination for multiple pages', () => {
      mockUseMerchantActivities.mockReturnValue({
        data: { data: mockActivities, total_pages: 3 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
    })

    it('should disable Previous on first page', () => {
      mockUseMerchantActivities.mockReturnValue({
        data: { data: mockActivities, total_pages: 3 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    })

    it('should navigate to next page when clicked', async () => {
      const user = userEvent.setup()
      mockUseMerchantActivities.mockReturnValue({
        data: { data: mockActivities, total_pages: 3 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      await user.click(screen.getByRole('button', { name: /next/i }))

      // Should call with page 2
      expect(mockUseMerchantActivities).toHaveBeenLastCalledWith(merchantId, 2)
    })
  })

  describe('activity types', () => {
    it('should display status change type', () => {
      const statusChangeActivity = [
        { ...mockActivities[2], activity_type: 'status_change' },
      ]
      mockUseMerchantActivities.mockReturnValue({
        data: { data: statusChangeActivity, total_pages: 1 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      expect(screen.getByText('Status Change')).toBeInTheDocument()
    })

    it('should handle unknown activity type with default icon', () => {
      const unknownActivity = [
        { ...mockActivities[0], activity_type: 'unknown_type' },
      ]
      mockUseMerchantActivities.mockReturnValue({
        data: { data: unknownActivity, total_pages: 1 },
        isLoading: false,
      })

      render(<ActivitiesTab merchantId={merchantId} />, { wrapper: createWrapper() })

      // Should still render without errors
      expect(screen.getByText('Activity Timeline')).toBeInTheDocument()
    })
  })
})
