import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MerchantFilters } from './MerchantFilters'

describe('MerchantFilters', () => {
  const defaultProps = {
    search: '',
    status: '',
    onSearchChange: vi.fn(),
    onStatusChange: vi.fn(),
    onClear: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('should render search input', () => {
      render(<MerchantFilters {...defaultProps} />)

      expect(screen.getByPlaceholderText('Search merchants...')).toBeInTheDocument()
    })

    it('should render status select', () => {
      render(<MerchantFilters {...defaultProps} />)

      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('should not show clear button when no filters active', () => {
      render(<MerchantFilters {...defaultProps} />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })

    it('should show clear button when search has value', () => {
      render(<MerchantFilters {...defaultProps} search="test" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should show clear button when status is set', () => {
      render(<MerchantFilters {...defaultProps} status="active" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should not show clear button when status is all', () => {
      render(<MerchantFilters {...defaultProps} status="all" />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })
  })

  describe('search input', () => {
    it('should display current search value', () => {
      render(<MerchantFilters {...defaultProps} search="acme" />)

      expect(screen.getByPlaceholderText('Search merchants...')).toHaveValue('acme')
    })

    it('should call onSearchChange when typing', async () => {
      const user = userEvent.setup()
      render(<MerchantFilters {...defaultProps} />)

      const input = screen.getByPlaceholderText('Search merchants...')
      await user.type(input, 'test')

      expect(defaultProps.onSearchChange).toHaveBeenCalled()
    })
  })

  describe('status select', () => {
    it('should show All Statuses by default', () => {
      render(<MerchantFilters {...defaultProps} status="all" />)

      expect(screen.getByRole('combobox')).toHaveTextContent('All Statuses')
    })

    it('should display selected status', () => {
      render(<MerchantFilters {...defaultProps} status="active" />)

      expect(screen.getByRole('combobox')).toHaveTextContent('Active')
    })

    it('should call onStatusChange when selecting option', async () => {
      const user = userEvent.setup()
      render(<MerchantFilters {...defaultProps} />)

      await user.click(screen.getByRole('combobox'))

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Active' })).toBeInTheDocument()
      })

      await user.click(screen.getByRole('option', { name: 'Active' }))

      expect(defaultProps.onStatusChange).toHaveBeenCalledWith('active')
    })

    it('should show all status options', async () => {
      const user = userEvent.setup()
      render(<MerchantFilters {...defaultProps} />)

      await user.click(screen.getByRole('combobox'))

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'All Statuses' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Lead' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Onboarding' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Active' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Churned' })).toBeInTheDocument()
      })
    })
  })

  describe('clear button', () => {
    it('should call onClear when clicked', async () => {
      const user = userEvent.setup()
      render(<MerchantFilters {...defaultProps} search="test" />)

      await user.click(screen.getByRole('button', { name: /clear/i }))

      expect(defaultProps.onClear).toHaveBeenCalled()
    })
  })
})
