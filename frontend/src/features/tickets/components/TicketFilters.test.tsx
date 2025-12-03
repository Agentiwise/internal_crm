import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TicketFilters } from './TicketFilters'

describe('TicketFilters', () => {
  const defaultProps = {
    status: '',
    priority: '',
    onStatusChange: vi.fn(),
    onPriorityChange: vi.fn(),
    onClear: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('should render status select', () => {
      render(<TicketFilters {...defaultProps} />)

      const comboboxes = screen.getAllByRole('combobox')
      expect(comboboxes.length).toBeGreaterThanOrEqual(1)
    })

    it('should render priority select', () => {
      render(<TicketFilters {...defaultProps} />)

      const comboboxes = screen.getAllByRole('combobox')
      expect(comboboxes.length).toBe(2)
    })

    it('should not show clear button when no filters active', () => {
      render(<TicketFilters {...defaultProps} />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })

    it('should show clear button when status is set', () => {
      render(<TicketFilters {...defaultProps} status="open" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should show clear button when priority is set', () => {
      render(<TicketFilters {...defaultProps} priority="high" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should not show clear button when filters are all', () => {
      render(<TicketFilters {...defaultProps} status="all" priority="all" />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })
  })

  describe('status select', () => {
    it('should show All Statuses by default', () => {
      render(<TicketFilters {...defaultProps} status="all" />)

      expect(screen.getAllByRole('combobox')[0]).toHaveTextContent('All Statuses')
    })

    it('should display selected status', () => {
      render(<TicketFilters {...defaultProps} status="open" />)

      expect(screen.getAllByRole('combobox')[0]).toHaveTextContent('Open')
    })

    it('should call onStatusChange when selecting option', async () => {
      const user = userEvent.setup()
      render(<TicketFilters {...defaultProps} />)

      const statusSelect = screen.getAllByRole('combobox')[0]
      await user.click(statusSelect)

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Open' })).toBeInTheDocument()
      })

      await user.click(screen.getByRole('option', { name: 'Open' }))

      expect(defaultProps.onStatusChange).toHaveBeenCalledWith('open')
    })

    it('should show all status options', async () => {
      const user = userEvent.setup()
      render(<TicketFilters {...defaultProps} />)

      await user.click(screen.getAllByRole('combobox')[0])

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'All Statuses' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Open' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'In Progress' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Waiting on Merchant' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Resolved' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Closed' })).toBeInTheDocument()
      })
    })
  })

  describe('priority select', () => {
    it('should show All Priorities by default', () => {
      render(<TicketFilters {...defaultProps} priority="all" />)

      expect(screen.getAllByRole('combobox')[1]).toHaveTextContent('All Priorities')
    })

    it('should display selected priority', () => {
      render(<TicketFilters {...defaultProps} priority="high" />)

      expect(screen.getAllByRole('combobox')[1]).toHaveTextContent('High')
    })

    it('should call onPriorityChange when selecting option', async () => {
      const user = userEvent.setup()
      render(<TicketFilters {...defaultProps} />)

      const prioritySelect = screen.getAllByRole('combobox')[1]
      await user.click(prioritySelect)

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'High' })).toBeInTheDocument()
      })

      await user.click(screen.getByRole('option', { name: 'High' }))

      expect(defaultProps.onPriorityChange).toHaveBeenCalledWith('high')
    })

    it('should show all priority options', async () => {
      const user = userEvent.setup()
      render(<TicketFilters {...defaultProps} />)

      await user.click(screen.getAllByRole('combobox')[1])

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'All Priorities' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Low' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Medium' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'High' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Urgent' })).toBeInTheDocument()
      })
    })
  })

  describe('clear button', () => {
    it('should call onClear when clicked', async () => {
      const user = userEvent.setup()
      render(<TicketFilters {...defaultProps} status="open" />)

      await user.click(screen.getByRole('button', { name: /clear/i }))

      expect(defaultProps.onClear).toHaveBeenCalled()
    })
  })
})
