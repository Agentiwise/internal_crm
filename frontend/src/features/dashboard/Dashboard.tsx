import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/features/auth/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import {
  Building2,
  Ticket,
  CheckSquare,
  DollarSign,
  Plus,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'

interface DashboardStats {
  my_merchants_count: number
  my_pending_tasks: number
  open_tickets: number
  total_volume_30d: number
}

export function Dashboard() {
  const { profile, isRole } = useAuth()
  const navigate = useNavigate()

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_dashboard_stats')
      if (error) throw error
      return data as unknown as DashboardStats
    },
  })

  // Fetch recent tasks
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['my-tasks-preview'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*, merchants(merchant_name)')
        .eq('assigned_to', profile!.id)
        .neq('status', 'completed')
        .is('deleted_at', null)
        .order('due_date', { ascending: true, nullsFirst: false })
        .limit(5)
      if (error) throw error
      return data
    },
    enabled: !!profile?.id,
  })

  // Fetch recent activities
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['recent-activities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*, merchants(merchant_name), users:created_by(full_name)')
        .order('created_at', { ascending: false })
        .limit(5)
      if (error) throw error
      return data
    },
  })

  const statCards = [
    {
      title: 'My Merchants',
      value: stats?.my_merchants_count || 0,
      icon: Building2,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      show: true,
    },
    {
      title: 'Open Tickets',
      value: stats?.open_tickets || 0,
      icon: Ticket,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      show: isRole(['support', 'ops']),
    },
    {
      title: 'Pending Tasks',
      value: stats?.my_pending_tasks || 0,
      icon: CheckSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      show: true,
    },
    {
      title: 'Volume (30d)',
      value: formatCurrency(stats?.total_volume_30d || 0),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      show: isRole(['sales', 'ops']),
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {profile?.full_name?.split(' ')[0]}</h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your merchants today.
          </p>
        </div>
        <Badge variant="secondary" className="capitalize">
          {profile?.role}
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards
          .filter((card) => card.show)
          .map((card) => (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <card.icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <div className="text-2xl font-bold">{card.value}</div>
                )}
              </CardContent>
            </Card>
          ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {isRole(['sales', 'ops']) && (
            <Button onClick={() => navigate('/merchants/new')}>
              <Plus className="mr-2 h-4 w-4" />
              Add Merchant
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate('/tickets/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Button>
          <Button variant="outline" onClick={() => navigate('/tasks/new')}>
            <Plus className="mr-2 h-4 w-4" />
            New Task
          </Button>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">My Pending Tasks</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tasks')}>
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {tasksLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : tasks && tasks.length > 0 ? (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/merchants/${task.merchant_id}`)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            task.priority === 'high'
                              ? 'destructive'
                              : task.priority === 'medium'
                              ? 'warning'
                              : 'secondary'
                          }
                          className="text-xs"
                        >
                          {task.priority}
                        </Badge>
                        <span className="font-medium truncate">{task.title}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {(task.merchants as any)?.merchant_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {task.due_date ? formatRelativeTime(task.due_date) : 'No due date'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>All caught up! No pending tasks.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activitiesLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : activities && activities.length > 0 ? (
              <div className="space-y-3">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg border"
                  >
                    <div className="p-2 rounded-lg bg-muted">
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">
                          {(activity.users as any)?.full_name || 'System'}
                        </span>{' '}
                        {activity.activity_type === 'note' && 'added a note'}
                        {activity.activity_type === 'call' && 'logged a call'}
                        {activity.activity_type === 'email' && 'sent an email'}
                        {activity.activity_type === 'meeting' && 'had a meeting'}
                        {activity.activity_type === 'status_change' && 'changed status'}
                        {activity.activity_type === 'system' && 'system event'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(activity.merchants as any)?.merchant_name} •{' '}
                        {formatRelativeTime(activity.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No recent activity.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
