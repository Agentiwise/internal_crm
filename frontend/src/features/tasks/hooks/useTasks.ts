import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/AuthContext'
import type { Task, TablesInsert, TablesUpdate } from '@/lib/database.types'

interface SearchTasksParams {
  status?: string
  priority?: string
  page?: number
  page_size?: number
}

export function useMyTasks(params: SearchTasksParams = {}) {
  const { profile } = useAuth()
  const { status, priority, page = 1, page_size = 20 } = params

  return useQuery({
    queryKey: ['my-tasks', { status, priority, page, page_size }],
    queryFn: async () => {
      let query = supabase
        .from('tasks')
        .select(`
          *,
          merchants(id, merchant_name),
          assigned_user:users!tasks_assigned_to_fkey(full_name)
        `, { count: 'exact' })
        .eq('assigned_to', profile!.id)
        .is('deleted_at', null)
        .order('due_date', { ascending: true, nullsFirst: false })

      if (status && status !== 'all') {
        query = query.eq('status', status)
      }

      if (priority && priority !== 'all') {
        query = query.eq('priority', priority)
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
    enabled: !!profile?.id,
  })
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          merchants(id, merchant_name, merchant_id),
          assigned_user:users!tasks_assigned_to_fkey(id, full_name, email)
        `)
        .eq('id', taskId!)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!taskId,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (task: TablesInsert<'tasks'>) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['merchant-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'tasks'> & { id: string }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['task', data.id] })
      queryClient.invalidateQueries({ queryKey: ['merchant-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}

export function useCompleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (taskId: string) => {
      const { data, error } = await supabase
        .from('tasks')
        .update({ status: 'completed' })
        .eq('id', taskId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['task', data.id] })
      queryClient.invalidateQueries({ queryKey: ['merchant-tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
  })
}
