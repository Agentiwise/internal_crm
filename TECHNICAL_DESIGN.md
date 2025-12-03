# Internal Merchant CRM - Technical Design

## 1. Normalized Relational Schema

### Core Tables

```sql
-- Users table (managed by Supabase Auth, extended with custom fields)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('sales', 'support', 'ops')),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_email ON users(email);

-- Merchants table
CREATE TABLE public.merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_name TEXT NOT NULL,
  legal_entity_name TEXT,
  merchant_id TEXT NOT NULL UNIQUE, -- External merchant ID from payment processor
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'churned')),
  industry TEXT,
  website TEXT,
  monthly_volume DECIMAL(15, 2),
  assigned_sales_rep UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_support_rep UUID REFERENCES users(id) ON DELETE SET NULL,
  onboarded_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ, -- Soft delete
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX idx_merchants_status ON merchants(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_merchants_assigned_sales ON merchants(assigned_sales_rep) WHERE deleted_at IS NULL;
CREATE INDEX idx_merchants_assigned_support ON merchants(assigned_support_rep) WHERE deleted_at IS NULL;
CREATE INDEX idx_merchants_merchant_id ON merchants(merchant_id);
CREATE INDEX idx_merchants_search ON merchants USING gin(to_tsvector('english', merchant_name || ' ' || COALESCE(legal_entity_name, '')));

-- Contacts table
CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  title TEXT,
  is_primary BOOLEAN DEFAULT false,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  UNIQUE(merchant_id, email)
);

CREATE INDEX idx_contacts_merchant ON contacts(merchant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_primary ON contacts(merchant_id, is_primary) WHERE is_primary = true AND deleted_at IS NULL;

-- Transactions table (read-only, populated by external ETL)
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE, -- External transaction ID
  amount DECIMAL(15, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method TEXT,
  customer_email TEXT,
  transaction_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transactions_merchant ON transactions(merchant_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX idx_transactions_status ON transactions(merchant_id, status);
CREATE INDEX idx_transactions_merchant_date ON transactions(merchant_id, transaction_date DESC);

-- Support Tickets table
CREATE TABLE public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  ticket_number TEXT NOT NULL UNIQUE,
  subject TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_on_customer', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  category TEXT CHECK (category IN ('technical', 'billing', 'onboarding', 'compliance', 'other')),
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX idx_tickets_merchant ON support_tickets(merchant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tickets_status ON support_tickets(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tickets_assigned ON support_tickets(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_tickets_priority ON support_tickets(priority, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_tickets_number ON support_tickets(ticket_number);

-- Activities/Notes table (polymorphic activity log)
CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('note', 'call', 'email', 'meeting', 'status_change', 'system')),
  subject TEXT,
  description TEXT NOT NULL,
  metadata JSONB, -- Flexible storage for activity-specific data
  related_entity_type TEXT CHECK (related_entity_type IN ('ticket', 'transaction', 'contact', 'task')),
  related_entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_activities_merchant ON activities(merchant_id);
CREATE INDEX idx_activities_created ON activities(merchant_id, created_at DESC);
CREATE INDEX idx_activities_type ON activities(activity_type);
CREATE INDEX idx_activities_related ON activities(related_entity_type, related_entity_id);

-- Tasks table
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date TIMESTAMPTZ,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

CREATE INDEX idx_tasks_merchant ON tasks(merchant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_assigned ON tasks(assigned_to) WHERE deleted_at IS NULL AND status != 'completed';
CREATE INDEX idx_tasks_due ON tasks(due_date) WHERE deleted_at IS NULL AND status != 'completed';
CREATE INDEX idx_tasks_status ON tasks(status) WHERE deleted_at IS NULL;
```

### Triggers for Updated_at

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_merchants_updated_at BEFORE UPDATE ON merchants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_contacts_updated_at BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_tickets_updated_at BEFORE UPDATE ON support_tickets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Auto-generate Ticket Numbers

```sql
CREATE SEQUENCE ticket_number_seq START 1000;

CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.ticket_number IS NULL THEN
    NEW.ticket_number = 'TKT-' || LPAD(nextval('ticket_number_seq')::TEXT, 6, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_generate_ticket_number
  BEFORE INSERT ON support_tickets
  FOR EACH ROW EXECUTE FUNCTION generate_ticket_number();
```

---

## 2. Supabase Auth & Role-Based Access Control

### Role Definitions

**Sales Role:**
- Full access to merchants they're assigned to
- Can view all merchants for pipeline management
- Create/edit contacts, tasks, activities
- Read-only access to tickets and transactions

**Support Role:**
- Full access to tickets (all merchants)
- Can view all merchants
- Create/edit activities related to support
- Read-only access to transactions
- Can create tasks

**Ops Role:**
- Full access to all entities
- Can manage users
- Can modify merchant assignments
- Access to all data for reporting

### Row-Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Users table policies
CREATE POLICY "Users can view all active users"
  ON users FOR SELECT
  USING (is_active = true);

CREATE POLICY "Ops can manage users"
  ON users FOR ALL
  USING (get_user_role() = 'ops');

-- Merchants table policies
CREATE POLICY "Sales can view all merchants"
  ON merchants FOR SELECT
  USING (
    deleted_at IS NULL AND
    get_user_role() IN ('sales', 'support', 'ops')
  );

CREATE POLICY "Sales can update assigned merchants"
  ON merchants FOR UPDATE
  USING (
    deleted_at IS NULL AND
    (
      get_user_role() = 'ops' OR
      (get_user_role() = 'sales' AND assigned_sales_rep = auth.uid())
    )
  );

CREATE POLICY "Sales can insert merchants"
  ON merchants FOR INSERT
  WITH CHECK (get_user_role() IN ('sales', 'ops'));

CREATE POLICY "Ops can soft delete merchants"
  ON merchants FOR UPDATE
  USING (get_user_role() = 'ops');

-- Contacts table policies
CREATE POLICY "Users can view contacts for visible merchants"
  ON contacts FOR SELECT
  USING (
    deleted_at IS NULL AND
    EXISTS (
      SELECT 1 FROM merchants m
      WHERE m.id = contacts.merchant_id
        AND m.deleted_at IS NULL
    )
  );

CREATE POLICY "Sales and Ops can manage contacts"
  ON contacts FOR ALL
  USING (
    get_user_role() IN ('sales', 'ops') AND
    EXISTS (
      SELECT 1 FROM merchants m
      WHERE m.id = contacts.merchant_id
        AND m.deleted_at IS NULL
        AND (
          get_user_role() = 'ops' OR
          m.assigned_sales_rep = auth.uid()
        )
    )
  );

-- Transactions table policies (read-only)
CREATE POLICY "Users can view transactions for visible merchants"
  ON transactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM merchants m
      WHERE m.id = transactions.merchant_id
        AND m.deleted_at IS NULL
    )
  );

-- Support tickets policies
CREATE POLICY "Users can view all tickets"
  ON support_tickets FOR SELECT
  USING (deleted_at IS NULL);

CREATE POLICY "Support and Ops can manage tickets"
  ON support_tickets FOR ALL
  USING (
    get_user_role() IN ('support', 'ops')
  );

CREATE POLICY "Sales can create tickets"
  ON support_tickets FOR INSERT
  WITH CHECK (get_user_role() IN ('sales', 'support', 'ops'));

-- Activities table policies
CREATE POLICY "Users can view activities for visible merchants"
  ON activities FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM merchants m
      WHERE m.id = activities.merchant_id
        AND m.deleted_at IS NULL
    )
  );

CREATE POLICY "Users can create activities"
  ON activities FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM merchants m
      WHERE m.id = activities.merchant_id
        AND m.deleted_at IS NULL
    )
  );

-- Tasks table policies
CREATE POLICY "Users can view tasks for visible merchants"
  ON tasks FOR SELECT
  USING (
    deleted_at IS NULL AND
    (
      assigned_to = auth.uid() OR
      created_by = auth.uid() OR
      get_user_role() = 'ops' OR
      EXISTS (
        SELECT 1 FROM merchants m
        WHERE m.id = tasks.merchant_id
          AND m.deleted_at IS NULL
          AND (
            m.assigned_sales_rep = auth.uid() OR
            m.assigned_support_rep = auth.uid()
          )
      )
    )
  );

CREATE POLICY "Users can manage their tasks"
  ON tasks FOR ALL
  USING (
    assigned_to = auth.uid() OR
    created_by = auth.uid() OR
    get_user_role() = 'ops'
  );
```

---

## 3. Core Supabase APIs & Database Functions

### Database Views

```sql
-- Merchant summary view with aggregated metrics
CREATE OR REPLACE VIEW merchant_summary AS
SELECT
  m.id,
  m.merchant_name,
  m.merchant_id,
  m.status,
  m.monthly_volume,
  m.assigned_sales_rep,
  m.assigned_support_rep,
  sr.full_name as sales_rep_name,
  sup.full_name as support_rep_name,
  m.created_at,
  m.updated_at,
  -- Aggregated metrics
  COUNT(DISTINCT t.id) FILTER (WHERE t.transaction_date >= NOW() - INTERVAL '30 days') as transactions_30d,
  SUM(t.amount) FILTER (WHERE t.transaction_date >= NOW() - INTERVAL '30 days') as volume_30d,
  COUNT(DISTINCT st.id) FILTER (WHERE st.status IN ('open', 'in_progress')) as open_tickets,
  COUNT(DISTINCT tk.id) FILTER (WHERE tk.status != 'completed' AND tk.deleted_at IS NULL) as pending_tasks,
  MAX(a.created_at) as last_activity_at
FROM merchants m
LEFT JOIN users sr ON m.assigned_sales_rep = sr.id
LEFT JOIN users sup ON m.assigned_support_rep = sup.id
LEFT JOIN transactions t ON m.id = t.merchant_id
LEFT JOIN support_tickets st ON m.id = st.merchant_id AND st.deleted_at IS NULL
LEFT JOIN tasks tk ON m.id = tk.merchant_id
LEFT JOIN activities a ON m.id = a.merchant_id
WHERE m.deleted_at IS NULL
GROUP BY m.id, sr.full_name, sup.full_name;

-- My merchants view (role-aware)
CREATE OR REPLACE VIEW my_merchants AS
SELECT ms.*
FROM merchant_summary ms
WHERE
  (get_user_role() = 'ops') OR
  (get_user_role() = 'sales' AND ms.assigned_sales_rep = auth.uid()) OR
  (get_user_role() = 'support' AND ms.assigned_support_rep = auth.uid());
```

### RPC Functions

```sql
-- Search merchants with pagination
CREATE OR REPLACE FUNCTION search_merchants(
  search_query TEXT DEFAULT NULL,
  status_filter TEXT DEFAULT NULL,
  assigned_to_filter UUID DEFAULT NULL,
  page_num INT DEFAULT 1,
  page_size INT DEFAULT 25
)
RETURNS TABLE (
  id UUID,
  merchant_name TEXT,
  merchant_id TEXT,
  status TEXT,
  monthly_volume DECIMAL,
  sales_rep_name TEXT,
  support_rep_name TEXT,
  transactions_30d BIGINT,
  volume_30d NUMERIC,
  open_tickets BIGINT,
  pending_tasks BIGINT,
  last_activity_at TIMESTAMPTZ,
  total_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH filtered_merchants AS (
    SELECT ms.*
    FROM merchant_summary ms
    WHERE
      (search_query IS NULL OR
       ms.merchant_name ILIKE '%' || search_query || '%' OR
       ms.merchant_id ILIKE '%' || search_query || '%')
      AND (status_filter IS NULL OR ms.status = status_filter)
      AND (assigned_to_filter IS NULL OR
           ms.assigned_sales_rep = assigned_to_filter OR
           ms.assigned_support_rep = assigned_to_filter)
  ),
  counted AS (
    SELECT COUNT(*) as total FROM filtered_merchants
  )
  SELECT
    fm.*,
    c.total as total_count
  FROM filtered_merchants fm
  CROSS JOIN counted c
  ORDER BY fm.last_activity_at DESC NULLS LAST, fm.created_at DESC
  LIMIT page_size
  OFFSET (page_num - 1) * page_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get merchant details with all related data
CREATE OR REPLACE FUNCTION get_merchant_details(merchant_uuid UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'merchant', (
      SELECT row_to_json(m)
      FROM (
        SELECT * FROM merchants WHERE id = merchant_uuid AND deleted_at IS NULL
      ) m
    ),
    'contacts', (
      SELECT COALESCE(json_agg(c), '[]'::json)
      FROM (
        SELECT * FROM contacts
        WHERE merchant_id = merchant_uuid AND deleted_at IS NULL
        ORDER BY is_primary DESC, created_at
      ) c
    ),
    'summary', (
      SELECT row_to_json(ms)
      FROM (
        SELECT * FROM merchant_summary WHERE id = merchant_uuid
      ) ms
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get paginated activities for a merchant
CREATE OR REPLACE FUNCTION get_merchant_activities(
  merchant_uuid UUID,
  page_num INT DEFAULT 1,
  page_size INT DEFAULT 50
)
RETURNS TABLE (
  id UUID,
  activity_type TEXT,
  subject TEXT,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  created_by UUID,
  creator_name TEXT,
  total_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH counted AS (
    SELECT COUNT(*) as total
    FROM activities
    WHERE merchant_id = merchant_uuid
  )
  SELECT
    a.id,
    a.activity_type,
    a.subject,
    a.description,
    a.metadata,
    a.created_at,
    a.created_by,
    u.full_name as creator_name,
    c.total as total_count
  FROM activities a
  LEFT JOIN users u ON a.created_by = u.id
  CROSS JOIN counted c
  WHERE a.merchant_id = merchant_uuid
  ORDER BY a.created_at DESC
  LIMIT page_size
  OFFSET (page_num - 1) * page_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get paginated tickets for a merchant
CREATE OR REPLACE FUNCTION get_merchant_tickets(
  merchant_uuid UUID,
  status_filter TEXT DEFAULT NULL,
  page_num INT DEFAULT 1,
  page_size INT DEFAULT 25
)
RETURNS TABLE (
  id UUID,
  ticket_number TEXT,
  subject TEXT,
  status TEXT,
  priority TEXT,
  category TEXT,
  assigned_to UUID,
  assigned_name TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  total_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH counted AS (
    SELECT COUNT(*) as total
    FROM support_tickets
    WHERE merchant_id = merchant_uuid
      AND deleted_at IS NULL
      AND (status_filter IS NULL OR status = status_filter)
  )
  SELECT
    st.id,
    st.ticket_number,
    st.subject,
    st.status,
    st.priority,
    st.category,
    st.assigned_to,
    u.full_name as assigned_name,
    st.created_at,
    st.updated_at,
    c.total as total_count
  FROM support_tickets st
  LEFT JOIN users u ON st.assigned_to = u.id
  CROSS JOIN counted c
  WHERE st.merchant_id = merchant_uuid
    AND st.deleted_at IS NULL
    AND (status_filter IS NULL OR st.status = status_filter)
  ORDER BY
    CASE st.priority
      WHEN 'urgent' THEN 1
      WHEN 'high' THEN 2
      WHEN 'medium' THEN 3
      WHEN 'low' THEN 4
    END,
    st.created_at DESC
  LIMIT page_size
  OFFSET (page_num - 1) * page_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get paginated transactions for a merchant
CREATE OR REPLACE FUNCTION get_merchant_transactions(
  merchant_uuid UUID,
  status_filter TEXT DEFAULT NULL,
  start_date TIMESTAMPTZ DEFAULT NULL,
  end_date TIMESTAMPTZ DEFAULT NULL,
  page_num INT DEFAULT 1,
  page_size INT DEFAULT 50
)
RETURNS TABLE (
  id UUID,
  transaction_id TEXT,
  amount DECIMAL,
  currency TEXT,
  status TEXT,
  payment_method TEXT,
  customer_email TEXT,
  transaction_date TIMESTAMPTZ,
  total_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH counted AS (
    SELECT COUNT(*) as total
    FROM transactions
    WHERE merchant_id = merchant_uuid
      AND (status_filter IS NULL OR status = status_filter)
      AND (start_date IS NULL OR transaction_date >= start_date)
      AND (end_date IS NULL OR transaction_date <= end_date)
  )
  SELECT
    t.id,
    t.transaction_id,
    t.amount,
    t.currency,
    t.status,
    t.payment_method,
    t.customer_email,
    t.transaction_date,
    c.total as total_count
  FROM transactions t
  CROSS JOIN counted c
  WHERE t.merchant_id = merchant_uuid
    AND (status_filter IS NULL OR t.status = status_filter)
    AND (start_date IS NULL OR t.transaction_date >= start_date)
    AND (end_date IS NULL OR t.transaction_date <= end_date)
  ORDER BY t.transaction_date DESC
  LIMIT page_size
  OFFSET (page_num - 1) * page_size;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Dashboard stats for current user
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
  user_role TEXT;
BEGIN
  user_role := get_user_role();

  SELECT json_build_object(
    'my_merchants_count', (
      SELECT COUNT(*)
      FROM merchants m
      WHERE m.deleted_at IS NULL
        AND (
          user_role = 'ops' OR
          (user_role = 'sales' AND m.assigned_sales_rep = auth.uid()) OR
          (user_role = 'support' AND m.assigned_support_rep = auth.uid())
        )
    ),
    'my_pending_tasks', (
      SELECT COUNT(*)
      FROM tasks
      WHERE assigned_to = auth.uid()
        AND status != 'completed'
        AND deleted_at IS NULL
    ),
    'open_tickets', (
      SELECT COUNT(*)
      FROM support_tickets
      WHERE status IN ('open', 'in_progress')
        AND deleted_at IS NULL
        AND (user_role IN ('support', 'ops') OR assigned_to = auth.uid())
    ),
    'total_volume_30d', (
      SELECT COALESCE(SUM(t.amount), 0)
      FROM transactions t
      JOIN merchants m ON t.merchant_id = m.id
      WHERE t.transaction_date >= NOW() - INTERVAL '30 days'
        AND m.deleted_at IS NULL
        AND (
          user_role = 'ops' OR
          (user_role = 'sales' AND m.assigned_sales_rep = auth.uid()) OR
          (user_role = 'support' AND m.assigned_support_rep = auth.uid())
        )
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 4. React UI Layout & Component Hierarchy

### Application Structure

```
src/
├── app/
│   ├── App.tsx                          # Root component with auth provider
│   ├── routes.tsx                       # Route definitions
│   └── layout/
│       ├── MainLayout.tsx               # App shell with nav
│       ├── Sidebar.tsx                  # Navigation sidebar
│       └── Header.tsx                   # Top header with user menu
│
├── features/
│   ├── auth/
│   │   ├── Login.tsx                    # Login page
│   │   ├── useAuth.ts                   # Auth hook
│   │   └── authSlice.ts                 # Auth state management
│   │
│   ├── dashboard/
│   │   ├── Dashboard.tsx                # Dashboard page with stats
│   │   └── components/
│   │       ├── StatsCard.tsx
│   │       └── QuickActions.tsx
│   │
│   ├── merchants/
│   │   ├── MerchantList.tsx             # Merchant list page
│   │   ├── MerchantDetail.tsx           # Merchant detail page with tabs
│   │   ├── components/
│   │   │   ├── MerchantTable.tsx        # Table component
│   │   │   ├── MerchantFilters.tsx      # Search/filter controls
│   │   │   ├── MerchantHeader.tsx       # Detail page header
│   │   │   ├── ContactsCard.tsx         # Contacts sidebar
│   │   │   └── CreateMerchantModal.tsx
│   │   ├── tabs/
│   │   │   ├── ActivitiesTab.tsx        # Activities/Notes tab
│   │   │   ├── TicketsTab.tsx           # Support tickets tab
│   │   │   └── TransactionsTab.tsx      # Transactions tab
│   │   └── hooks/
│   │       ├── useMerchants.ts
│   │       ├── useMerchantDetail.ts
│   │       └── useMerchantFilters.ts
│   │
│   ├── tickets/
│   │   ├── TicketList.tsx               # All tickets view
│   │   ├── TicketDetail.tsx             # Ticket detail modal/page
│   │   └── components/
│   │       ├── TicketForm.tsx
│   │       └── TicketStatusBadge.tsx
│   │
│   ├── tasks/
│   │   ├── MyTasks.tsx                  # Current user's tasks
│   │   └── components/
│   │       ├── TaskList.tsx
│   │       └── TaskForm.tsx
│   │
│   └── activities/
│       └── components/
│           ├── ActivityFeed.tsx         # Timeline component
│           ├── ActivityItem.tsx
│           └── CreateActivityForm.tsx
│
├── shared/
│   ├── components/
│   │   ├── ui/                          # shadcn/ui components
│   │   │   ├── Button.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Dialog.tsx
│   │   │   └── ...
│   │   ├── DataTable.tsx                # Reusable paginated table
│   │   ├── SearchInput.tsx
│   │   ├── Pagination.tsx
│   │   └── EmptyState.tsx
│   │
│   ├── hooks/
│   │   ├── useSupabase.ts               # Supabase client hook
│   │   ├── usePagination.ts             # Pagination logic
│   │   └── useDebounce.ts
│   │
│   └── lib/
│       ├── supabase.ts                  # Supabase client config
│       ├── types.ts                     # TypeScript types
│       └── utils.ts
│
└── config/
    └── constants.ts
```

### Key Pages & Components

#### 1. Merchant List View

```typescript
// features/merchants/MerchantList.tsx
interface MerchantListProps {}

export function MerchantList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  const { data, isLoading, error } = useMerchants({
    searchQuery,
    statusFilter,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Merchants</h1>
        <CreateMerchantModal />
      </div>

      <MerchantFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      <MerchantTable
        merchants={data?.merchants || []}
        isLoading={isLoading}
      />

      <Pagination
        currentPage={page}
        totalCount={data?.totalCount || 0}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}
```

#### 2. Merchant Detail View

```typescript
// features/merchants/MerchantDetail.tsx
interface MerchantDetailProps {
  merchantId: string;
}

export function MerchantDetail({ merchantId }: MerchantDetailProps) {
  const { data, isLoading } = useMerchantDetail(merchantId);
  const [activeTab, setActiveTab] = useState('activities');

  if (isLoading) return <LoadingSkeleton />;
  if (!data) return <NotFound />;

  return (
    <div className="container mx-auto py-6">
      <MerchantHeader merchant={data.merchant} />

      <div className="grid grid-cols-12 gap-6 mt-6">
        {/* Main content area */}
        <div className="col-span-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="activities">Activity & Notes</TabsTrigger>
              <TabsTrigger value="tickets">
                Support Tickets
                {data.summary.open_tickets > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {data.summary.open_tickets}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
            </TabsList>

            <TabsContent value="activities">
              <ActivitiesTab merchantId={merchantId} />
            </TabsContent>

            <TabsContent value="tickets">
              <TicketsTab merchantId={merchantId} />
            </TabsContent>

            <TabsContent value="transactions">
              <TransactionsTab merchantId={merchantId} />
            </TabsContent>

            <TabsContent value="tasks">
              <TasksTab merchantId={merchantId} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Merchant Info</CardTitle>
            </CardHeader>
            <CardContent>
              <MerchantInfoCard merchant={data.merchant} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
            </CardHeader>
            <CardContent>
              <ContactsCard
                contacts={data.contacts}
                merchantId={merchantId}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <QuickStatsCard summary={data.summary} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
```

#### 3. Activities Tab

```typescript
// features/merchants/tabs/ActivitiesTab.tsx
interface ActivitiesTabProps {
  merchantId: string;
}

export function ActivitiesTab({ merchantId }: ActivitiesTabProps) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMerchantActivities(merchantId, page);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Activity Timeline</h3>
        <Button onClick={() => setIsCreating(true)}>
          Add Note
        </Button>
      </div>

      {isCreating && (
        <CreateActivityForm
          merchantId={merchantId}
          onClose={() => setIsCreating(false)}
        />
      )}

      <ActivityFeed
        activities={data?.activities || []}
        isLoading={isLoading}
      />

      <Pagination
        currentPage={page}
        totalCount={data?.totalCount || 0}
        pageSize={50}
        onPageChange={setPage}
      />
    </div>
  );
}
```

#### 4. Tickets Tab

```typescript
// features/merchants/tabs/TicketsTab.tsx
interface TicketsTabProps {
  merchantId: string;
}

export function TicketsTab({ merchantId }: TicketsTabProps) {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const { data, isLoading } = useMerchantTickets(merchantId, statusFilter, page);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Select value={statusFilter || 'all'} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tickets</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>

        <Button>Create Ticket</Button>
      </div>

      <DataTable
        columns={ticketColumns}
        data={data?.tickets || []}
        isLoading={isLoading}
        onRowClick={(ticket) => setSelectedTicket(ticket.id)}
      />

      <Pagination
        currentPage={page}
        totalCount={data?.totalCount || 0}
        pageSize={25}
        onPageChange={setPage}
      />

      {selectedTicket && (
        <TicketDetail
          ticketId={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
```

#### 5. Transactions Tab

```typescript
// features/merchants/tabs/TransactionsTab.tsx
interface TransactionsTabProps {
  merchantId: string;
}

export function TransactionsTab({ merchantId }: TransactionsTabProps) {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);

  const { data, isLoading } = useMerchantTransactions(
    merchantId,
    statusFilter,
    dateRange,
    page
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Select value={statusFilter || 'all'} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Transactions</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>

        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="text-2xl font-bold">
                ${data?.summary.total_volume.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Count</p>
              <p className="text-2xl font-bold">
                {data?.summary.total_count.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Transaction</p>
              <p className="text-2xl font-bold">
                ${data?.summary.avg_amount.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={transactionColumns}
        data={data?.transactions || []}
        isLoading={isLoading}
      />

      <Pagination
        currentPage={page}
        totalCount={data?.totalCount || 0}
        pageSize={50}
        onPageChange={setPage}
      />
    </div>
  );
}
```

---

## 5. Key Integration Points

### Supabase Client Setup

```typescript
// shared/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types'; // Generated types

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Type-safe table references
export const db = {
  merchants: () => supabase.from('merchants'),
  contacts: () => supabase.from('contacts'),
  transactions: () => supabase.from('transactions'),
  tickets: () => supabase.from('support_tickets'),
  activities: () => supabase.from('activities'),
  tasks: () => supabase.from('tasks'),
  users: () => supabase.from('users'),
};
```

### Auth Flow

```typescript
// features/auth/useAuth.ts
import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/shared/lib/supabase';

interface AuthUser extends User {
  role?: string;
  full_name?: string;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) {
      setUser({ ...session!.user, ...data });
    }
    setLoading(false);
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return {
    session,
    user,
    loading,
    signIn,
    signOut,
  };
}
```

### Data Fetching Hooks

```typescript
// features/merchants/hooks/useMerchants.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/shared/lib/supabase';

interface UseMerchantsParams {
  searchQuery?: string;
  statusFilter?: string | null;
  assignedToFilter?: string | null;
  page?: number;
  pageSize?: number;
}

export function useMerchants({
  searchQuery = '',
  statusFilter = null,
  assignedToFilter = null,
  page = 1,
  pageSize = 25,
}: UseMerchantsParams = {}) {
  return useQuery({
    queryKey: ['merchants', searchQuery, statusFilter, assignedToFilter, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('search_merchants', {
        search_query: searchQuery || null,
        status_filter: statusFilter,
        assigned_to_filter: assignedToFilter,
        page_num: page,
        page_size: pageSize,
      });

      if (error) throw error;

      return {
        merchants: data || [],
        totalCount: data?.[0]?.total_count || 0,
      };
    },
  });
}

// features/merchants/hooks/useMerchantDetail.ts
export function useMerchantDetail(merchantId: string) {
  return useQuery({
    queryKey: ['merchant', merchantId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_details', {
        merchant_uuid: merchantId,
      });

      if (error) throw error;
      return data;
    },
    enabled: !!merchantId,
  });
}

// features/merchants/hooks/useMerchantActivities.ts
export function useMerchantActivities(merchantId: string, page: number = 1) {
  return useQuery({
    queryKey: ['merchant-activities', merchantId, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_merchant_activities', {
        merchant_uuid: merchantId,
        page_num: page,
        page_size: 50,
      });

      if (error) throw error;

      return {
        activities: data || [],
        totalCount: data?.[0]?.total_count || 0,
      };
    },
    enabled: !!merchantId,
  });
}
```

### Mutations

```typescript
// features/activities/hooks/useCreateActivity.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/shared/lib/supabase';

interface CreateActivityData {
  merchant_id: string;
  activity_type: string;
  subject?: string;
  description: string;
  metadata?: Record<string, any>;
}

export function useCreateActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateActivityData) => {
      const { data: activity, error } = await supabase
        .from('activities')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return activity;
    },
    onSuccess: (_, variables) => {
      // Invalidate merchant activities query
      queryClient.invalidateQueries({
        queryKey: ['merchant-activities', variables.merchant_id],
      });
    },
  });
}

// features/tickets/hooks/useUpdateTicket.ts
export function useUpdateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ticketId,
      updates
    }: {
      ticketId: string;
      updates: Partial<SupportTicket>
    }) => {
      const { data, error } = await supabase
        .from('support_tickets')
        .update(updates)
        .eq('id', ticketId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({
        queryKey: ['merchant-tickets', data.merchant_id],
      });
      queryClient.invalidateQueries({
        queryKey: ['ticket', data.id],
      });
    },
  });
}
```

### Real-time Subscriptions (Optional)

```typescript
// features/merchants/hooks/useMerchantRealtime.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/shared/lib/supabase';

export function useMerchantRealtime(merchantId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to activities for this merchant
    const activitiesChannel = supabase
      .channel(`merchant-${merchantId}-activities`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities',
          filter: `merchant_id=eq.${merchantId}`,
        },
        () => {
          queryClient.invalidateQueries({
            queryKey: ['merchant-activities', merchantId],
          });
        }
      )
      .subscribe();

    // Subscribe to tickets for this merchant
    const ticketsChannel = supabase
      .channel(`merchant-${merchantId}-tickets`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'support_tickets',
          filter: `merchant_id=eq.${merchantId}`,
        },
        () => {
          queryClient.invalidateQueries({
            queryKey: ['merchant-tickets', merchantId],
          });
        }
      )
      .subscribe();

    return () => {
      activitiesChannel.unsubscribe();
      ticketsChannel.unsubscribe();
    };
  }, [merchantId, queryClient]);
}
```

---

## 6. Implementation Checklist

### Phase 1: Foundation (Week 1)
- [ ] Set up Supabase project and configure auth
- [ ] Create database schema with all tables and indexes
- [ ] Implement RLS policies
- [ ] Create database functions and views
- [ ] Generate TypeScript types from Supabase
- [ ] Set up React project with routing and auth

### Phase 2: Core Features (Week 2-3)
- [ ] Implement authentication flow
- [ ] Build merchant list view with search/filter
- [ ] Build merchant detail view with tabs
- [ ] Implement activities/notes functionality
- [ ] Implement support tickets functionality
- [ ] Implement transactions read-only view

### Phase 3: Additional Features (Week 4)
- [ ] Build tasks functionality
- [ ] Build dashboard with stats
- [ ] Implement real-time updates (optional)
- [ ] Add role-based UI controls
- [ ] Implement contacts management

### Phase 4: Polish & Deploy (Week 5)
- [ ] Add loading states and error handling
- [ ] Implement pagination throughout
- [ ] Add form validations
- [ ] Performance optimization
- [ ] Testing and bug fixes
- [ ] Deploy to production

---

## 7. Key Architectural Decisions

### Scalability Considerations

1. **Pagination Strategy**: All list queries use cursor-based pagination with offset/limit for simplicity. For very large datasets (>100k rows), consider keyset pagination using indexed columns.

2. **Indexing**: Strategic indexes on foreign keys, status fields, and date columns ensure fast queries. Full-text search index on merchant names enables fast search.

3. **Read-Only Transactions Table**: Transactions are populated by external ETL and marked read-only in RLS, preventing accidental modifications through the UI.

4. **Soft Deletes**: Most entities use soft deletes (deleted_at timestamp) to maintain data integrity and enable audit trails.

5. **Activity Log**: Generic activities table with JSONB metadata allows flexible event tracking without schema changes.

### Security Considerations

1. **Row-Level Security**: All tables have RLS enabled with role-based policies enforcing access control at the database level.

2. **Role Hierarchy**: Ops role has full access, Sales has merchant-scoped access, Support has ticket-focused access.

3. **Audit Trail**: created_by and updated_by fields track who made changes, with timestamps for when.

4. **No Direct API Keys**: Use Supabase auth flow with JWTs, never expose service role key to frontend.

### Performance Optimizations

1. **Materialized Views**: Consider creating materialized views for merchant_summary if query performance degrades with large datasets.

2. **Query Optimization**: All RPC functions use CTEs for counting total results, enabling efficient pagination.

3. **React Query Caching**: Aggressive caching with React Query reduces redundant API calls.

4. **Real-time Subscriptions**: Optional and scoped to specific merchants to avoid overwhelming the client.

### Developer Experience

1. **Type Safety**: Generate TypeScript types from Supabase schema for end-to-end type safety.

2. **Component Library**: Use shadcn/ui for consistent, accessible components with minimal overhead.

3. **Code Organization**: Feature-based folder structure keeps related code together and enables easy navigation.

4. **Reusable Hooks**: Custom hooks encapsulate data fetching logic and can be reused across components.
