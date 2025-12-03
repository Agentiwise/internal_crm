import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { SupportTicket, TablesInsert, TablesUpdate } from '@/lib/database.types'

interface SearchTicketsParams {
  status?: string
  priority?: string
  assigned_to?: string
  page?: number
  page_size?: number
}

// Fetch all tickets for Kanban board (no pagination, fetches more data)
export function useTicketsForKanban() {
  return useQuery({
    queryKey: ['tickets-kanban'],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from('support_tickets')
        .select(`
          *,
          merchants(merchant_name),
          assigned_user:users!support_tickets_assigned_to_fkey(full_name),
          created_user:users!support_tickets_created_by_fkey(full_name)
        `, { count: 'exact' })
        .is('deleted_at', null)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(500)

      if (error) throw error

      return {
        data,
        total_count: count || 0,
      }
    },
  })
}

export function useTickets(params: SearchTicketsParams = {}) {
  const { status, priority, assigned_to, page = 1, page_size = 20 } = params

  return useQuery({
    queryKey: ['tickets', { status, priority, assigned_to, page, page_size }],
    queryFn: async () => {
      let query = supabase
        .from('support_tickets')
        .select(`
          *,
          merchants(merchant_name),
          assigned_user:users!support_tickets_assigned_to_fkey(full_name),
          created_user:users!support_tickets_created_by_fkey(full_name)
        `, { count: 'exact' })
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (status && status !== 'all') {
        query = query.eq('status', status)
      }

      if (priority && priority !== 'all') {
        query = query.eq('priority', priority)
      }

      if (assigned_to) {
        query = query.eq('assigned_to', assigned_to)
      }

      const from = (page - 1) * page_size
      const to = from + page_size - 1
      query = query.range(from, to)

      const { data, error, count } = await query

      if (error) throw error

      return {
        data,
        total_count: count || 0,
        page,
        page_size,
        total_pages: Math.ceil((count || 0) / page_size),
      }
    },
  })
}

export function useTicket(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('support_tickets')
        .select(`
          *,
          merchants(id, merchant_name, merchant_id),
          assigned_user:users!support_tickets_assigned_to_fkey(id, full_name, email),
          created_user:users!support_tickets_created_by_fkey(id, full_name, email)
        `)
        .eq('id', ticketId!)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!ticketId,
  })
}

export function useCreateTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ticket: TablesInsert<'support_tickets'>) => {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert(ticket)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })
}

export function useUpdateTicket() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'support_tickets'> & { id: string }) => {
      const { data, error } = await supabase
        .from('support_tickets')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['tickets-kanban'] })
      queryClient.invalidateQueries({ queryKey: ['ticket', data.id] })
    },
  })
}

export function useTicketComments(ticketId: string | undefined) {
  return useQuery({
    queryKey: ['ticket-comments', ticketId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*, users:created_by(full_name)')
        .eq('related_entity_id', ticketId!)
        .eq('related_entity_type', 'ticket')
        .order('created_at', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!ticketId,
  })
}
