import { useNavigate } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
import { Badge } from '@/shared/components/ui/badge'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { MerchantSummary } from '@/lib/database.types'

interface MerchantTableProps {
  merchants: MerchantSummary[] | undefined
  isLoading: boolean
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'destructive'> = {
  lead: 'secondary',
  onboarding: 'default',
  active: 'success',
  churned: 'destructive',
}

export function MerchantTable({ merchants, isLoading }: MerchantTableProps) {
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (!merchants || merchants.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No merchants found.
      </div>
    )
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Merchant</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Sales Rep</TableHead>
            <TableHead className="text-right">30d Volume</TableHead>
            <TableHead className="text-right">Open Tickets</TableHead>
            <TableHead>Last Activity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {merchants.map((merchant) => (
            <TableRow
              key={merchant.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => navigate(`/merchants/${merchant.id}`)}
            >
              <TableCell>
                <div>
                  <div className="font-medium">{merchant.merchant_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {merchant.merchant_id}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={statusVariants[merchant.status ?? ''] || 'secondary'}>
                  {merchant.status ?? 'Unknown'}
                </Badge>
              </TableCell>
              <TableCell>
                {merchant.sales_rep_name ? (
                  <div className="font-medium">{merchant.sales_rep_name}</div>
                ) : (
                  <span className="text-muted-foreground">Unassigned</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(Number(merchant.volume_30d) || 0)}
              </TableCell>
              <TableCell className="text-right">
                {(merchant.open_tickets ?? 0) > 0 ? (
                  <Badge variant="destructive">{merchant.open_tickets}</Badge>
                ) : (
                  <span className="text-muted-foreground">0</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {merchant.last_activity_at
                  ? formatDate(merchant.last_activity_at)
                  : 'No activity'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
