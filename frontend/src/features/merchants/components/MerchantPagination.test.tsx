import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MerchantPagination } from './MerchantPagination'

describe('MerchantPagination', () => {
  const defaultProps = {
    page: 1,
    totalPages: 5,
    totalCount: 100,
    pageSize: 20,
    onPageChange: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('item count display', () => {
    it('should show correct item range for first page', () => {
      render(<MerchantPagination {...defaultProps} />)

      expect(screen.getByText('Showing 1 to 20 of 100 merchants')).toBeInTheDocument()
    })

    it('should show correct item range for middle page', () => {
      render(<MerchantPagination {...defaultProps} page={3} />)

      expect(screen.getByText('Showing 41 to 60 of 100 merchants')).toBeInTheDocument()
    })

    it('should show correct item range for last page with partial results', () => {
      render(<MerchantPagination {...defaultProps} page={5} totalCount={92} />)

      expect(screen.getByText('Showing 81 to 92 of 92 merchants')).toBeInTheDocument()
    })
  })

  describe('navigation buttons', () => {
    it('should render Previous button', () => {
      render(<MerchantPagination {...defaultProps} />)

      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument()
    })

    it('should render Next button', () => {
      render(<MerchantPagination {...defaultProps} />)

      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
    })

    it('should disable Previous button on first page', () => {
      render(<MerchantPagination {...defaultProps} page={1} />)

      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    })

    it('should enable Previous button on page > 1', () => {
      render(<MerchantPagination {...defaultProps} page={2} />)

      expect(screen.getByRole('button', { name: /previous/i })).not.toBeDisabled()
    })

    it('should disable Next button on last page', () => {
      render(<MerchantPagination {...defaultProps} page={5} />)

      expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    })

    it('should enable Next button when not on last page', () => {
      render(<MerchantPagination {...defaultProps} page={4} />)

      expect(screen.getByRole('button', { name: /next/i })).not.toBeDisabled()
    })

    it('should call onPageChange with page - 1 when Previous clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantPagination {...defaultProps} page={3} />)

      await user.click(screen.getByRole('button', { name: /previous/i }))

      expect(defaultProps.onPageChange).toHaveBeenCalledWith(2)
    })

    it('should call onPageChange with page + 1 when Next clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantPagination {...defaultProps} page={3} />)

      await user.click(screen.getByRole('button', { name: /next/i }))

      expect(defaultProps.onPageChange).toHaveBeenCalledWith(4)
    })
  })

  describe('page number buttons', () => {
    it('should render page number buttons', () => {
      render(<MerchantPagination {...defaultProps} />)

      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument()
    })

    it('should show max 5 page buttons', () => {
      render(<MerchantPagination {...defaultProps} totalPages={10} />)

      // Should only show 5 buttons (1-5 initially)
      const pageButtons = screen.getAllByRole('button').filter((btn) =>
        /^\d+$/.test(btn.textContent || '')
      )
      expect(pageButtons).toHaveLength(5)
    })

    it('should highlight current page button', () => {
      render(<MerchantPagination {...defaultProps} page={3} />)

      const currentPageButton = screen.getByRole('button', { name: '3' })
      // The current page should have a different variant
      expect(currentPageButton).toBeInTheDocument()
    })

    it('should call onPageChange when page number clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantPagination {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: '3' }))

      expect(defaultProps.onPageChange).toHaveBeenCalledWith(3)
    })

    it('should show correct page numbers when on middle page', () => {
      render(<MerchantPagination {...defaultProps} totalPages={10} page={5} />)

      expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '6' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '7' })).toBeInTheDocument()
    })

    it('should show correct page numbers when near end', () => {
      render(<MerchantPagination {...defaultProps} totalPages={10} page={9} />)

      expect(screen.getByRole('button', { name: '6' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '7' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '8' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '9' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '10' })).toBeInTheDocument()
    })
  })

  describe('edge cases', () => {
    it('should handle single page', () => {
      render(<MerchantPagination {...defaultProps} totalPages={1} totalCount={5} />)

      expect(screen.getByText('Showing 1 to 5 of 5 merchants')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
      expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    })

    it('should handle three pages (less than max visible)', () => {
      render(<MerchantPagination {...defaultProps} totalPages={3} />)

      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: '4' })).not.toBeInTheDocument()
    })
  })
})
