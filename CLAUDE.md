# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Internal Merchant CRM for a payments processor. Merchant-centric views for Sales, Support, and Ops roles.

**Tech Stack:**
- Frontend: React with shadcn/ui components
- Backend: Supabase (Postgres, Auth, Row-Level Security, APIs)
- State Management: React Query for data fetching/caching

## Architecture

### Data Model (6 core entities)
- **Merchant** - Hub entity; all other data radiates from here
- **Contact** - Merchant contacts with primary flag
- **Transaction** - Read-only, populated by external ETL
- **SupportTicket** - Auto-generated ticket numbers, priority/status tracking
- **Activity** - Polymorphic activity log (notes, calls, emails, system events) with JSONB metadata
- **Task** - Assignable tasks with due dates

### Role-Based Access Control
| Role | Access |
|------|--------|
| Sales | Full access to assigned merchants, create tickets, read-only transactions |
| Support | Full ticket access, create tasks/activities, read-only transactions |
| Ops | Full access to everything, user management |

RLS policies enforce access at database level via `get_user_role()` helper function.

### Frontend Structure (planned)
```
src/
├── features/           # Feature-based modules
│   ├── merchants/      # List, Detail, tabs (Activities, Tickets, Transactions, Tasks)
│   ├── tickets/        # Global ticket list, detail sheet
│   ├── tasks/          # My Tasks view
│   └── activities/     # Activity feed components
├── shared/
│   ├── components/ui/  # shadcn/ui components
│   ├── hooks/          # useSupabase, usePagination, useDebounce
│   └── lib/            # supabase client, types, utils
└── app/
    └── layout/         # MainLayout, Sidebar, Header
```

### Key Supabase Functions
- `search_merchants()` - Paginated search with filters
- `get_merchant_details()` - Full merchant data with contacts
- `get_merchant_activities/tickets/transactions()` - Paginated lists per merchant
- `get_dashboard_stats()` - Role-aware dashboard metrics

## Design Documents

- `TECHNICAL_DESIGN.md` - Complete database schema, RLS policies, RPC functions, React component hierarchy, integration patterns
- `UIUX_DESIGN.md` - Information architecture, ASCII wireframes, component specs, role-based UI variations, interaction patterns

## Custom Agents

- **uiux-crm-designer** - UI/UX design agent for internal tools. Outputs 5-section design documents with ASCII wireframes mapped to shadcn/ui components. Use for designing new screens or workflows.
