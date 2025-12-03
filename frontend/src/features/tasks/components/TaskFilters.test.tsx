import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskFilters } from './TaskFilters'

describe('TaskFilters', () => {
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
      render(<TaskFilters {...defaultProps} />)

      const comboboxes = screen.getAllByRole('combobox')
      expect(comboboxes.length).toBeGreaterThanOrEqual(1)
    })

    it('should render priority select', () => {
      render(<TaskFilters {...defaultProps} />)

      const comboboxes = screen.getAllByRole('combobox')
      expect(comboboxes.length).toBe(2)
    })

    it('should not show clear button when no filters active', () => {
      render(<TaskFilters {...defaultProps} />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })

    it('should show clear button when status is set', () => {
      render(<TaskFilters {...defaultProps} status="pending" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should show clear button when priority is set', () => {
      render(<TaskFilters {...defaultProps} priority="high" />)

      expect(screen.getByRole('button', { name: /clear/i })).toBeInTheDocument()
    })

    it('should not show clear button when filters are all', () => {
      render(<TaskFilters {...defaultProps} status="all" priority="all" />)

      expect(screen.queryByRole('button', { name: /clear/i })).not.toBeInTheDocument()
    })
  })

  describe('status select', () => {
    it('should show All Statuses by default', () => {
      render(<TaskFilters {...defaultProps} status="all" />)

      expect(screen.getAllByRole('combobox')[0]).toHaveTextContent('All Statuses')
    })

    it('should display selected status', () => {
      render(<TaskFilters {...defaultProps} status="pending" />)

      expect(screen.getAllByRole('combobox')[0]).toHaveTextContent('Pending')
    })

    it('should call onStatusChange when selecting option', async () => {
      const user = userEvent.setup()
      render(<TaskFilters {...defaultProps} />)

      const statusSelect = screen.getAllByRole('combobox')[0]
      await user.click(statusSelect)

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Pending' })).toBeInTheDocument()
      })

      await user.click(screen.getByRole('option', { name: 'Pending' }))

      expect(defaultProps.onStatusChange).toHaveBeenCalledWith('pending')
    })

    it('should show all status options', async () => {
      const user = userEvent.setup()
      render(<TaskFilters {...defaultProps} />)

      await user.click(screen.getAllByRole('combobox')[0])

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'All Statuses' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Pending' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'In Progress' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Completed' })).toBeInTheDocument()
      })
    })
  })

  describe('priority select', () => {
    it('should show All Priorities by default', () => {
      render(<TaskFilters {...defaultProps} priority="all" />)

      expect(screen.getAllByRole('combobox')[1]).toHaveTextContent('All Priorities')
    })

    it('should display selected priority', () => {
      render(<TaskFilters {...defaultProps} priority="high" />)

      expect(screen.getAllByRole('combobox')[1]).toHaveTextContent('High')
    })

    it('should call onPriorityChange when selecting option', async () => {
      const user = userEvent.setup()
      render(<TaskFilters {...defaultProps} />)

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
      render(<TaskFilters {...defaultProps} />)

      await user.click(screen.getAllByRole('combobox')[1])

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'All Priorities' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Low' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'Medium' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: 'High' })).toBeInTheDocument()
      })
    })
  })

  describe('clear button', () => {
    it('should call onClear when clicked', async () => {
      const user = userEvent.setup()
      render(<TaskFilters {...defaultProps} status="pending" />)

      await user.click(screen.getByRole('button', { name: /clear/i }))

      expect(defaultProps.onClear).toHaveBeenCalled()
    })
  })
})
