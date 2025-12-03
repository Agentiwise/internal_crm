import { useState } from 'react'
import { useMerchantTransactions } from '../../hooks/useMerchants'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { CreditCard } from 'lucide-react'

interface TransactionsTabProps {
  merchantId: string
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'destructive'> = {
  approved: 'success',
  declined: 'destructive',
  pending: 'secondary',
  refunded: 'default',
  chargeback: 'destructive',
}

export function TransactionsTab({ merchantId }: TransactionsTabProps) {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useMerchantTransactions(merchantId, page)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  const transactions = (data as any)?.data || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Transaction History</h3>
      </div>

      {transactions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <CreditCard className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No transactions found for this merchant.
          </CardContent>
        </Card>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Card</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((txn: any) => (
                <TableRow key={txn.id}>
                  <TableCell className="font-mono text-sm">
                    {txn.transaction_id}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTime(txn.transaction_date)}
                  </TableCell>
                  <TableCell className="capitalize">{txn.transaction_type}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariants[txn.status] || 'secondary'}>
                      {txn.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {txn.card_brand && (
                      <span className="text-sm">
                        {txn.card_brand} ****{txn.card_last_four}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(txn.amount / 100, txn.currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
