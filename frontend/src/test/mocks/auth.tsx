import { vi } from 'vitest'
import type { ReactNode } from 'react'
import { createContext, useContext } from 'react'
import type { Session, User as SupabaseUser } from '@supabase/supabase-js'
import type { User, UserRole } from '@/lib/database.types'

// Mock user profiles
export const mockSalesUser: User = {
  id: 'sales-user-id',
  email: 'sales@example.com',
  full_name: 'Sales User',
  role: 'sales',
  is_active: true,
  avatar_url: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
}

export const mockSupportUser: User = {
  id: 'support-user-id',
  email: 'support@example.com',
  full_name: 'Support User',
  role: 'support',
  is_active: true,
  avatar_url: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
}

export const mockOpsUser: User = {
  id: 'ops-user-id',
  email: 'ops@example.com',
  full_name: 'Ops User',
  role: 'ops',
  is_active: true,
  avatar_url: null,
  created_at: '2024-01-01T00:00:00.000Z',
  updated_at: '2024-01-01T00:00:00.000Z',
}

// Mock auth context value factory
export function createMockAuthContext(profile: User | null = mockSalesUser, loading = false) {
  const mockSupabaseUser: SupabaseUser | null = profile
    ? ({
        id: profile.id,
        email: profile.email,
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        created_at: profile.created_at,
      } as SupabaseUser)
    : null

  const mockSession: Session | null = mockSupabaseUser
    ? ({
        access_token: 'mock-token',
        refresh_token: 'mock-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: mockSupabaseUser,
      } as Session)
    : null

  return {
    session: mockSession,
    user: mockSupabaseUser
      ? {
          ...mockSupabaseUser,
          role: profile?.role as UserRole,
          full_name: profile?.full_name,
        }
      : null,
    profile,
    loading,
    signIn: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn().mockResolvedValue(undefined),
    isRole: vi.fn((role: UserRole | UserRole[]) => {
      if (!profile) return false
      if (Array.isArray(role)) return role.includes(profile.role as UserRole)
      return profile.role === role
    }),
  }
}

// Mock Auth Context
const MockAuthContext = createContext(createMockAuthContext())

interface MockAuthProviderProps {
  children: ReactNode
  profile?: User | null
  loading?: boolean
}

export function MockAuthProvider({
  children,
  profile = mockSalesUser,
  loading = false,
}: MockAuthProviderProps) {
  const value = createMockAuthContext(profile, loading)
  return <MockAuthContext.Provider value={value}>{children}</MockAuthContext.Provider>
}

export function useMockAuth() {
  return useContext(MockAuthContext)
}

// Helper to create mock useAuth return value for vi.mock
export function getMockUseAuth(profile: User | null = mockSalesUser, loading = false) {
  return () => createMockAuthContext(profile, loading)
}
