import { useState } from 'react'
import { useMerchantActivities } from '../../hooks/useMerchants'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatDateTime } from '@/lib/utils'
import {
  MessageSquare,
  Phone,
  Mail,
  Users,
  RefreshCw,
  Settings,
  Plus,
} from 'lucide-react'

interface ActivitiesTabProps {
  merchantId: string
}

const activityIcons: Record<string, any> = {
  note: MessageSquare,
  call: Phone,
  email: Mail,
  meeting: Users,
  status_change: RefreshCw,
  system: Settings,
}

const activityLabels: Record<string, string> = {
  note: 'Note',
  call: 'Call',
  email: 'Email',
  meeting: 'Meeting',
  status_change: 'Status Change',
  system: 'System',
}

export function ActivitiesTab({ merchantId }: ActivitiesTabProps) {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMerchantActivities(merchantId, page)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    )
  }

  const activities = (data as any)?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Activity Timeline</h3>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Activity
        </Button>
      </div>

      {activities.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No activities recorded yet.
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-4">
            {activities.map((activity: any) => {
              const Icon = activityIcons[activity.activity_type] || MessageSquare
              return (
                <div key={activity.id} className="relative flex gap-4 pl-12">
                  <div className="absolute left-4 w-5 h-5 bg-background rounded-full border-2 border-primary flex items-center justify-center">
                    <Icon className="h-3 w-3 text-primary" />
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">
                              {activityLabels[activity.activity_type]}
                            </Badge>
                            <span className="font-medium">
                              {activity.created_by_name || 'System'}
                            </span>
                          </div>
                          {activity.subject && (
                            <p className="font-medium mt-2">{activity.subject}</p>
                          )}
                          {activity.body && (
                            <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
                              {activity.body}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(activity.created_at)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {(data as any)?.total_pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= (data as any).total_pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
