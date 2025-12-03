import { useNavigate } from 'react-router-dom'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { ArrowLeft, Building2, Edit, Phone, Mail, MapPin } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface MerchantHeaderProps {
  merchant: any
  isLoading: boolean
}

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'destructive'> = {
  lead: 'secondary',
  onboarding: 'default',
  active: 'success',
  churned: 'destructive',
}

export function MerchantHeader({ merchant, isLoading }: MerchantHeaderProps) {
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
    )
  }

  const primaryContact = merchant?.contacts?.find((c: any) => c.is_primary)

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate('/merchants')}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Merchants
      </Button>

      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{merchant?.merchant_name}</h1>
              <Badge variant={statusVariants[merchant?.status] || 'secondary'} className="capitalize">
                {merchant?.status}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              MID: {merchant?.merchant_id}
            </p>
            {primaryContact && (
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {primaryContact.email}
                </span>
                {primaryContact.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" />
                    {primaryContact.phone}
                  </span>
                )}
              </div>
            )}
            {merchant?.address && (
              <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {[merchant.address, merchant.city, merchant.state, merchant.postal_code]
                  .filter(Boolean)
                  .join(', ')}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4 mt-6">
        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">30-Day Volume</p>
          <p className="text-2xl font-bold mt-1">
            {formatCurrency(merchant?.transaction_volume_30d || 0)}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Total Transactions</p>
          <p className="text-2xl font-bold mt-1">
            {merchant?.transaction_count_30d || 0}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Open Tickets</p>
          <p className="text-2xl font-bold mt-1">
            {merchant?.open_tickets || 0}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">MCC</p>
          <p className="text-2xl font-bold mt-1">
            {merchant?.mcc || 'N/A'}
          </p>
        </div>
      </div>
    </div>
  )
}
