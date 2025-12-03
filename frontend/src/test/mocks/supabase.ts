import { vi } from 'vitest'
import type { User, Session } from '@supabase/supabase-js'

// Mock user data
export const mockUser: Partial<User> = {
  id: 'test-user-id',
  email: 'test@example.com',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2024-01-01T00:00:00.000Z',
}

export const mockSession: Partial<Session> = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: mockUser as User,
}

// Mock auth methods
export const mockAuthMethods = {
  getSession: vi.fn().mockResolvedValue({ data: { session: mockSession }, error: null }),
  signInWithPassword: vi.fn().mockResolvedValue({
    data: { user: mockUser, session: mockSession },
    error: null,
  }),
  signOut: vi.fn().mockResolvedValue({ error: null }),
  onAuthStateChange: vi.fn().mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  }),
}

// Mock database query builder
export function createMockQueryBuilder<T>(data: T[] | T | null, error: Error | null = null) {
  const builder: Record<string, unknown> = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    neq: vi.fn().mockReturnThis(),
    gt: vi.fn().mockReturnThis(),
    lt: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    like: vi.fn().mockReturnThis(),
    ilike: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: Array.isArray(data) ? data[0] : data,
      error,
    }),
    maybeSingle: vi.fn().mockResolvedValue({
      data: Array.isArray(data) ? data[0] : data,
      error,
    }),
    // Default resolution for chained calls
    then: vi.fn().mockImplementation((resolve) =>
      resolve({ data: Array.isArray(data) ? data : [data], error, count: Array.isArray(data) ? data.length : 1 })
    ),
  }

  // Override then for async resolution
  Object.defineProperty(builder, 'then', {
    value: (resolve: (value: { data: T[] | T | null; error: Error | null; count: number }) => void) => {
      return Promise.resolve().then(() => {
        resolve({
          data: data,
          error,
          count: Array.isArray(data) ? data.length : data ? 1 : 0,
        })
      })
    },
  })

  return builder
}

// Mock RPC methods
export function createMockRpcResponse<T>(data: T, error: Error | null = null) {
  return vi.fn().mockResolvedValue({ data, error })
}

// Create a complete mock Supabase client
export function createMockSupabaseClient() {
  return {
    auth: mockAuthMethods,
    from: vi.fn().mockReturnValue(createMockQueryBuilder([])),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  }
}

// Export a default mock client for easy imports
export const mockSupabaseClient = createMockSupabaseClient()
