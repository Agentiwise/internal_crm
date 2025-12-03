import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { formatDate, formatRelativeTime } from '@/lib/utils'
import { Clock, Building2, AlertCircle } from 'lucide-react'
import { useCompleteTask } from '../hooks/useTasks'

interface TaskCardProps {
  task: any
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

export function TaskCard({ task }: TaskCardProps) {
  const navigate = useNavigate()
  const completeTask = useCompleteTask()

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed'

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (task.status !== 'completed') {
      completeTask.mutate(task.id)
    }
  }

  const handleCardClick = () => {
    if (task.merchant_id) {
      navigate(`/merchants/${task.merchant_id}`)
    }
  }

  return (
    <Card
      className={`cursor-pointer hover:bg-muted/50 transition-colors ${isOverdue ? 'border-destructive/50' : ''}`}
      onClick={handleCardClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div onClick={handleComplete}>
            <Checkbox
              checked={task.status === 'completed'}
              className="mt-1"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={priorityVariants[task.priority] || 'secondary'}>
                {task.priority}
              </Badge>
              <Badge variant={statusVariants[task.status] || 'secondary'}>
                {task.status.replace(/_/g, ' ')}
              </Badge>
              {isOverdue && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Overdue
                </Badge>
              )}
            </div>
            <h4 className={`font-medium mt-2 ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
              {task.title}
            </h4>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              {task.merchants && (
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {(task.merchants as any).merchant_name}
                </span>
              )}
              {task.due_date && (
                <span className={`flex items-center gap-1 ${isOverdue ? 'text-destructive' : ''}`}>
                  <Clock className="h-3.5 w-3.5" />
                  Due: {formatDate(task.due_date)}
                </span>
              )}
            </div>
          </div>
          <div className="text-xs text-muted-foreground whitespace-nowrap">
            {formatRelativeTime(task.created_at)}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
