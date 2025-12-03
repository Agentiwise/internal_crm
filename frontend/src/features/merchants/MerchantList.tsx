import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { useMerchants } from './hooks/useMerchants'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { MerchantFilters } from './components/MerchantFilters'
import { MerchantTable } from './components/MerchantTable'
import { MerchantPagination } from './components/MerchantPagination'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Plus, AlertCircle } from 'lucide-react'

export function MerchantList() {
  const navigate = useNavigate()
  const { isRole } = useAuth()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading, error } = useMerchants({
    search: debouncedSearch,
    status: status === 'all' ? '' : status,
    page,
    page_size: 20,
  })

  const handleClearFilters = () => {
    setSearch('')
    setStatus('')
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Merchants</h1>
          <p className="text-muted-foreground mt-1">
            Manage and view all merchant accounts
          </p>
        </div>
        {isRole(['sales', 'ops']) && (
          <Button onClick={() => navigate('/merchants/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Add Merchant
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Merchants</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <MerchantFilters
            search={search}
            status={status}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onClear={handleClearFilters}
          />

          {error && (
            <div className="flex items-center gap-2 p-4 rounded-lg border border-destructive bg-destructive/10 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>Failed to load merchants: {error.message}</span>
            </div>
          )}

          <MerchantTable
            merchants={data?.data}
            isLoading={isLoading}
          />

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
