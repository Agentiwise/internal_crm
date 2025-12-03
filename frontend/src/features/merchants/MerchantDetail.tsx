import { useParams } from 'react-router-dom'
import { useMerchant } from './hooks/useMerchants'
import { MerchantHeader } from './components/MerchantHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { ActivitiesTab } from './components/tabs/ActivitiesTab'
import { TicketsTab } from './components/tabs/TicketsTab'
import { TransactionsTab } from './components/tabs/TransactionsTab'
import { TasksTab } from './components/tabs/TasksTab'
import { ContactsTab } from './components/tabs/ContactsTab'
import { MessageSquare, Ticket, CreditCard, CheckSquare, Users } from 'lucide-react'
import type { Contact, Merchant } from '@/lib/database.types'

interface MerchantDetails extends Merchant {
  contacts: Contact[]
}

export function MerchantDetail() {
  const { merchantId } = useParams<{ merchantId: string }>()
  const { data: merchantData, isLoading } = useMerchant(merchantId)
  const merchant = merchantData as MerchantDetails | undefined

  return (
    <div className="p-6 space-y-6">
      <MerchantHeader merchant={merchant} isLoading={isLoading} />

      <Tabs defaultValue="activities" className="space-y-4">
        <TabsList>
          <TabsTrigger value="activities" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Activities
          </TabsTrigger>
          <TabsTrigger value="tickets" className="flex items-center gap-2">
            <Ticket className="h-4 w-4" />
            Tickets
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Transactions
          </TabsTrigger>
          <TabsTrigger value="tasks" className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="contacts" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Contacts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activities">
          {merchantId && <ActivitiesTab merchantId={merchantId} />}
        </TabsContent>

        <TabsContent value="tickets">
          {merchantId && <TicketsTab merchantId={merchantId} />}
        </TabsContent>

        <TabsContent value="transactions">
          {merchantId && <TransactionsTab merchantId={merchantId} />}
        </TabsContent>

        <TabsContent value="tasks">
          {merchantId && <TasksTab merchantId={merchantId} />}
        </TabsContent>

        <TabsContent value="contacts">
          <ContactsTab contacts={merchant?.contacts || []} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
