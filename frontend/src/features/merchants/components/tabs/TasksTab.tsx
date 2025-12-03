import { useState } from 'react'
import { useMerchantTasks } from '../../hooks/useMerchants'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatDate } from '@/lib/utils'
import { CheckSquare, Plus, Clock } from 'lucide-react'

interface TasksTabProps {
  merchantId: string
}

const priorityVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'warning'> = {
  low: 'secondary',
  medium: 'default',
  high: 'warning',
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success'> = {
  pending: 'secondary',
  in_progress: 'default',
  completed: 'success',
}

export function TasksTab({ merchantId }: TasksTabProps) {
  const [page, setPage] = useState(1)
  const { data: tasks, isLoading } = useMerchantTasks(merchantId, page)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Tasks</h3>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      {!tasks || tasks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No tasks for this merchant.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task: any) => (
            <Card key={task.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={task.status === 'completed'}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={priorityVariants[task.priority] || 'secondary'}>
                        {task.priority}
                      </Badge>
                      <Badge variant={statusVariants[task.status] || 'secondary'}>
                        {task.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <h4 className={`font-medium mt-1 ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      {task.due_date && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Due: {formatDate(task.due_date)}
                        </span>
                      )}
                      {(task.users as any)?.full_name && (
                        <span>Assigned: {(task.users as any).full_name}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
