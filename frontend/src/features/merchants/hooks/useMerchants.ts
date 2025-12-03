import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Merchant, MerchantSummary, TablesInsert, TablesUpdate } from '@/lib/database.types'

interface SearchMerchantsParams {
  search?: string
  status?: string
  assigned_to?: string
  page?: number
  page_size?: number
}

interface SearchMerchantsResult {
  data: MerchantSummary[]
  total_count: number
  page: number
  page_size: number
  total_pages: number
}

function isSearchMerchantsResult(value: unknown): value is SearchMerchantsResult {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return (
    Array.isArray(obj.data) &&
    typeof obj.total_count === 'number' &&
    typeof obj.page === 'number' &&
    typeof obj.page_size === 'number' &&
    typeof obj.total_pages === 'number'
  )
}

export function useMerchants(params: SearchMerchantsParams = {}) {
  const { search = '', status, assigned_to, page = 1, page_size = 20 } = params

  return useQuery({
    queryKey: ['merchants', { search, status, assigned_to, page, page_size }],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('search_merchants', {
        search_query: search || undefined,
        status_filter: status,
        assigned_to_filter: assigned_to,
        page_num: page,
        page_size: page_size,
      })
      if (error) throw error
      if (!isSearchMerchantsResult(data)) {
        throw new Error('Invalid response format from search_merchants')
      }
      return data
    },
  })
}

export function useMerchant(merchantId: string | undefined) {
  return useQuery({
    queryKey: ['merchant', merchantId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_details', {
        merchant_uuid: merchantId!,
      })
      if (error) throw error
      return data
    },
    enabled: !!merchantId,
  })
}

export function useCreateMerchant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (merchant: TablesInsert<'merchants'>) => {
      const { data, error } = await supabase
        .from('merchants')
        .insert(merchant)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] })
    },
  })
}

export function useUpdateMerchant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'merchants'> & { id: string }) => {
      const { data, error } = await supabase
        .from('merchants')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['merchants'] })
      queryClient.invalidateQueries({ queryKey: ['merchant', data.id] })
    },
  })
}

export function useMerchantActivities(merchantId: string | undefined, page = 1) {
  return useQuery({
    queryKey: ['merchant-activities', merchantId, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_activities', {
        merchant_uuid: merchantId!,
        page_num: page,
        page_size: 20,
      })
      if (error) throw error
      return data
    },
    enabled: !!merchantId,
  })
}

export function useMerchantTickets(merchantId: string | undefined, page = 1) {
  return useQuery({
    queryKey: ['merchant-tickets', merchantId, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_tickets', {
        merchant_uuid: merchantId!,
        page_num: page,
        page_size: 20,
      })
      if (error) throw error
      return data
    },
    enabled: !!merchantId,
  })
}

export function useMerchantTransactions(merchantId: string | undefined, page = 1) {
  return useQuery({
    queryKey: ['merchant-transactions', merchantId, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_transactions', {
        merchant_uuid: merchantId!,
        page_num: page,
        page_size: 20,
      })
      if (error) throw error
      return data
    },
    enabled: !!merchantId,
  })
}

export function useMerchantTasks(merchantId: string | undefined, page = 1) {
  return useQuery({
    queryKey: ['merchant-tasks', merchantId, page],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*, users:assigned_to(full_name)')
        .eq('merchant_id', merchantId!)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .range((page - 1) * 20, page * 20 - 1)
      if (error) throw error
      return data
    },
    enabled: !!merchantId,
  })
}
