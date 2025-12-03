import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMyTasks } from './hooks/useTasks'
import { TaskFilters } from './components/TaskFilters'
import { TaskCard } from './components/TaskCard'
import { MerchantPagination } from '@/features/merchants/components/MerchantPagination'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Plus, CheckSquare } from 'lucide-react'

export function TaskList() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useMyTasks({
    status: status === 'all' ? '' : status,
    priority: priority === 'all' ? '' : priority,
    page,
    page_size: 20,
  })

  const handleClearFilters = () => {
    setStatus('')
    setPriority('')
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handlePriorityChange = (value: string) => {
    setPriority(value)
    setPage(1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Tasks</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your assigned tasks
          </p>
        </div>
        <Button onClick={() => navigate('/tasks/new')}>
          <Plus className="mr-2 h-4 w-4" />
          New Task
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <TaskFilters
            status={status}
            priority={priority}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onClear={handleClearFilters}
          />

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : !data?.data || data.data.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No tasks found</p>
              <p className="text-sm mt-1">
                {status || priority
                  ? 'Try adjusting your filters'
                  : 'You have no tasks assigned yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.data.map((task: any) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}

          {data && data.total_pages > 1 && (
            <MerchantPagination
              page={page}
              totalPages={data.total_pages}
              totalCount={data.total_count}
              pageSize={20}
              onPageChange={setPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
