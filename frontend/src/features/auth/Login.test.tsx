import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Login } from './Login'

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock useAuth
const mockSignIn = vi.fn()
vi.mock('./AuthContext', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
  }),
}))

function renderLogin(initialEntries: string[] = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Login />
    </MemoryRouter>
  )
}

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSignIn.mockResolvedValue({ error: null })
  })

  describe('rendering', () => {
    it('should render login form with all elements', () => {
      renderLogin()

      expect(screen.getByRole('heading', { name: /merchant crm/i })).toBeInTheDocument()
      expect(
        screen.getByText(/enter your credentials to access the dashboard/i)
      ).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('should show demo credentials', () => {
      renderLogin()

      expect(screen.getByText(/demo credentials/i)).toBeInTheDocument()
      expect(screen.getByText(/demo@example.com/i)).toBeInTheDocument()
    })

    it('should have email input with correct type', () => {
      renderLogin()

      const emailInput = screen.getByLabelText(/email/i)
      expect(emailInput).toHaveAttribute('type', 'email')
    })

    it('should have password input with correct type', () => {
      renderLogin()

      const passwordInput = screen.getByLabelText(/password/i)
      expect(passwordInput).toHaveAttribute('type', 'password')
    })

    it('should have required inputs', () => {
      renderLogin()

      expect(screen.getByLabelText(/email/i)).toBeRequired()
      expect(screen.getByLabelText(/password/i)).toBeRequired()
    })
  })

  describe('form submission', () => {
    it('should call signIn with email and password on submit', async () => {
      const user = userEvent.setup()
      renderLogin()

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123')
    })

    it('should navigate to home on successful sign in', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValue({ error: null })
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/')
      })
    })

    it('should display error message on failed sign in', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValue({
        error: { message: 'Invalid login credentials' },
      })
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid login credentials/i)).toBeInTheDocument()
      })
    })

    it('should not navigate when sign in fails', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValue({
        error: { message: 'Invalid credentials' },
      })
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'wrong')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
      })
      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('loading state', () => {
    it('should show loading state during sign in', async () => {
      const user = userEvent.setup()
      // Make signIn take some time
      mockSignIn.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ error: null }), 100))
      )
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      // Button should show loading text
      expect(screen.getByRole('button', { name: /signing in/i })).toBeInTheDocument()
    })

    it('should disable inputs during loading', async () => {
      const user = userEvent.setup()
      mockSignIn.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ error: null }), 100))
      )
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      expect(screen.getByLabelText(/email/i)).toBeDisabled()
      expect(screen.getByLabelText(/password/i)).toBeDisabled()
    })

    it('should disable submit button during loading', async () => {
      const user = userEvent.setup()
      mockSignIn.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ error: null }), 100))
      )
      renderLogin()

      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'password123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    })
  })

  describe('input handling', () => {
    it('should update email value on change', async () => {
      const user = userEvent.setup()
      renderLogin()

      const emailInput = screen.getByLabelText(/email/i)
      await user.type(emailInput, 'user@test.com')

      expect(emailInput).toHaveValue('user@test.com')
    })

    it('should update password value on change', async () => {
      const user = userEvent.setup()
      renderLogin()

      const passwordInput = screen.getByLabelText(/password/i)
      await user.type(passwordInput, 'secret123')

      expect(passwordInput).toHaveValue('secret123')
    })

    it('should clear error when form is resubmitted', async () => {
      const user = userEvent.setup()
      mockSignIn
        .mockResolvedValueOnce({ error: { message: 'First error' } })
        .mockResolvedValueOnce({ error: null })
      renderLogin()

      // First submission - fails
      await user.type(screen.getByLabelText(/email/i), 'test@example.com')
      await user.type(screen.getByLabelText(/password/i), 'wrong')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/first error/i)).toBeInTheDocument()
      })

      // Second submission - error should be cleared
      await user.clear(screen.getByLabelText(/password/i))
      await user.type(screen.getByLabelText(/password/i), 'correct')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.queryByText(/first error/i)).not.toBeInTheDocument()
      })
    })
  })

  describe('accessibility', () => {
    it('should have accessible labels for inputs', () => {
      renderLogin()

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)

      expect(emailInput).toHaveAccessibleName()
      expect(passwordInput).toHaveAccessibleName()
    })

    it('should have submit button with accessible name', () => {
      renderLogin()

      const button = screen.getByRole('button', { name: /sign in/i })
      expect(button).toHaveAccessibleName()
    })
  })
})
