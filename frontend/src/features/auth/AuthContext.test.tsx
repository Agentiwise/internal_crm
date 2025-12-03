import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { AuthProvider, useAuth } from './AuthContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'

// Mock Supabase
const mockGetSession = vi.fn()
const mockSignInWithPassword = vi.fn()
const mockSignOut = vi.fn()
const mockOnAuthStateChange = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
      signInWithPassword: (creds: { email: string; password: string }) =>
        mockSignInWithPassword(creds),
      signOut: () => mockSignOut(),
      onAuthStateChange: (callback: (event: string, session: unknown) => void) =>
        mockOnAuthStateChange(callback),
    },
    from: (table: string) => mockFrom(table),
  },
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>{children}</AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    )
  }
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    // Default mock implementations
    mockGetSession.mockResolvedValue({ data: { session: null }, error: null })
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    })
    mockSignOut.mockResolvedValue({ error: null })
  })

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        renderHook(() => useAuth())
      }).toThrow('useAuth must be used within an AuthProvider')

      consoleSpy.mockRestore()
    })

    it('should provide initial loading state', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      // Initially loading
      expect(result.current.loading).toBe(true)

      // Wait for loading to complete
      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
    })

    it('should return null session when not authenticated', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.session).toBeNull()
      expect(result.current.user).toBeNull()
      expect(result.current.profile).toBeNull()
    })

    it('should fetch user profile when session exists', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: 'test@example.com',
      }
      const mockSession = {
        access_token: 'token',
        user: mockUser,
      }
      const mockProfile = {
        id: 'test-user-id',
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'sales',
        is_active: true,
      }

      mockGetSession.mockResolvedValue({ data: { session: mockSession }, error: null })

      // Mock the profile fetch
      const mockSelect = vi.fn().mockReturnThis()
      const mockEq = vi.fn().mockReturnThis()
      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })

      mockFrom.mockReturnValue({
        select: mockSelect,
        eq: mockEq,
        single: mockSingle,
      })
      mockSelect.mockReturnValue({ eq: mockEq })
      mockEq.mockReturnValue({ single: mockSingle })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.session).toEqual(mockSession)
      expect(result.current.profile).toEqual(mockProfile)
    })
  })

  describe('signIn', () => {
    it('should call supabase signInWithPassword', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })
      mockSignInWithPassword.mockResolvedValue({
        data: { user: { id: 'user-id' }, session: {} },
        error: null,
      })

      // Mock profile fetch for the signed in user
      const mockSingle = vi.fn().mockResolvedValue({
        data: { id: 'user-id', role: 'sales', full_name: 'Test' },
        error: null,
      })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'password')
        expect(response.error).toBeNull()
      })

      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password',
      })
    })

    it('should return error when sign in fails', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })
      const mockError = new Error('Invalid credentials')
      mockSignInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: mockError,
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'wrong')
        expect(response.error).toEqual(mockError)
      })
    })
  })

  describe('signOut', () => {
    it('should call supabase signOut and clear state', async () => {
      const mockUser = { id: 'test-user-id', email: 'test@example.com' }
      const mockSession = { access_token: 'token', user: mockUser }
      const mockProfile = {
        id: 'test-user-id',
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'sales',
        is_active: true,
      }

      mockGetSession.mockResolvedValue({ data: { session: mockSession }, error: null })

      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      await act(async () => {
        await result.current.signOut()
      })

      expect(mockSignOut).toHaveBeenCalled()
      expect(result.current.session).toBeNull()
      expect(result.current.user).toBeNull()
      expect(result.current.profile).toBeNull()
    })
  })

  describe('isRole', () => {
    it('should return false when profile is null', async () => {
      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.isRole('sales')).toBe(false)
      expect(result.current.isRole(['sales', 'support'])).toBe(false)
    })

    it('should check single role correctly', async () => {
      const mockUser = { id: 'test-user-id', email: 'test@example.com' }
      const mockSession = { access_token: 'token', user: mockUser }
      const mockProfile = {
        id: 'test-user-id',
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'sales',
        is_active: true,
      }

      mockGetSession.mockResolvedValue({ data: { session: mockSession }, error: null })

      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.profile).not.toBeNull()
      })

      expect(result.current.isRole('sales')).toBe(true)
      expect(result.current.isRole('support')).toBe(false)
      expect(result.current.isRole('ops')).toBe(false)
    })

    it('should check array of roles correctly', async () => {
      const mockUser = { id: 'test-user-id', email: 'test@example.com' }
      const mockSession = { access_token: 'token', user: mockUser }
      const mockProfile = {
        id: 'test-user-id',
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'support',
        is_active: true,
      }

      mockGetSession.mockResolvedValue({ data: { session: mockSession }, error: null })

      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.profile).not.toBeNull()
      })

      expect(result.current.isRole(['sales', 'support'])).toBe(true)
      expect(result.current.isRole(['sales', 'ops'])).toBe(false)
    })
  })

  describe('auth state changes', () => {
    it('should handle auth state changes', async () => {
      let authChangeCallback: (event: string, session: unknown) => void

      mockGetSession.mockResolvedValue({ data: { session: null }, error: null })
      mockOnAuthStateChange.mockImplementation((callback) => {
        authChangeCallback = callback
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.session).toBeNull()

      // Simulate sign in event
      const mockUser = { id: 'new-user-id', email: 'new@example.com' }
      const mockSession = { access_token: 'new-token', user: mockUser }
      const mockProfile = {
        id: 'new-user-id',
        email: 'new@example.com',
        full_name: 'New User',
        role: 'ops',
        is_active: true,
      }

      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      act(() => {
        authChangeCallback!('SIGNED_IN', mockSession)
      })

      await waitFor(() => {
        expect(result.current.session).toEqual(mockSession)
      })
    })

    it('should handle sign out event', async () => {
      const mockUser = { id: 'test-user-id', email: 'test@example.com' }
      const mockSession = { access_token: 'token', user: mockUser }
      const mockProfile = {
        id: 'test-user-id',
        email: 'test@example.com',
        full_name: 'Test User',
        role: 'sales',
        is_active: true,
      }

      let authChangeCallback: (event: string, session: unknown) => void

      mockGetSession.mockResolvedValue({ data: { session: mockSession }, error: null })
      mockOnAuthStateChange.mockImplementation((callback) => {
        authChangeCallback = callback
        return { data: { subscription: { unsubscribe: vi.fn() } } }
      })

      const mockSingle = vi.fn().mockResolvedValue({ data: mockProfile, error: null })
      mockFrom.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: mockSingle,
          }),
        }),
      })

      const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() })

      await waitFor(() => {
        expect(result.current.session).not.toBeNull()
      })

      // Simulate sign out event
      act(() => {
        authChangeCallback!('SIGNED_OUT', null)
      })

      await waitFor(() => {
        expect(result.current.session).toBeNull()
        expect(result.current.user).toBeNull()
        expect(result.current.profile).toBeNull()
      })
    })
  })
})
