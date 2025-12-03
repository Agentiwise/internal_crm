# Internal Merchant CRM - UI/UX Design Document

## 1. UX Overview

- **Mental Model**: Merchant-centric design where the merchant is the hub entity; all related data (contacts, tickets, transactions, activities, tasks) radiates from the merchant detail view
- **Primary Navigation**: Persistent left sidebar with role-aware menu items; secondary navigation via tabs within detail views
- **Key Design Decisions**: Information-dense desktop-first layouts optimized for 1280px+ viewports; progressive disclosure keeps complex data scannable; inline actions reduce modal fatigue
- **Power User Optimizations**: Global command palette (Cmd+K) for quick navigation and actions; keyboard shortcuts for common operations; persistent filters via URL state
- **Role Differentiation**: Dashboard metrics and visible actions adapt per role; Sales sees pipeline focus, Support sees ticket queue, Ops sees system-wide overview

---

## 2. Screen Inventory

| Screen | Purpose | Primary User Actions |
|--------|---------|---------------------|
| **Dashboard** | Role-aware home showing key metrics and actionable items | View stats, click through to assigned items, quick-add actions |
| **Merchant List** | Browse, search, and filter all merchants | Search, filter by status/assignee, click to detail, create new |
| **Merchant Detail** | Central hub for all merchant information | View/edit info, navigate tabs, add notes, manage contacts |
| **Merchant > Activities Tab** | Chronological activity feed and notes | View timeline, add note/call/email log |
| **Merchant > Tickets Tab** | Support tickets for this merchant | View tickets, filter by status, create ticket, open detail |
| **Merchant > Transactions Tab** | Read-only transaction history | Filter by date/status, view transaction details |
| **Merchant > Tasks Tab** | Tasks associated with merchant | View tasks, create task, mark complete |
| **Ticket List** | Global view of all support tickets | Filter, sort, assign, bulk actions |
| **Ticket Detail** | Full ticket information and conversation | Update status, add notes, reassign |
| **My Tasks** | Current user's assigned tasks across all merchants | View, filter, complete, create tasks |
| **Settings (Ops only)** | User management and system settings | Manage users, view audit logs |

---

## 3. Navigation & Layout

### 3.1 App Shell Structure

```
+-----------------------------------------------------------------------+
|  [Logo]  Internal CRM                    [Cmd+K Search] [User Menu v] |
+----------+------------------------------------------------------------+
|          |                                                            |
| SIDEBAR  |                    MAIN CONTENT AREA                       |
|          |                                                            |
| [Home]   |  +------------------------------------------------------+  |
|          |  | Breadcrumb: Merchants > Acme Corp                    |  |
| MAIN     |  +------------------------------------------------------+  |
| -------  |  |                                                      |  |
| [Dash]   |  |                  Page Content                        |  |
| [Merch]  |  |                                                      |  |
| [Tickets]|  |                                                      |  |
| [Tasks]  |  |                                                      |  |
|          |  |                                                      |  |
| -------  |  |                                                      |  |
| SETTINGS |  |                                                      |  |
| [Users]* |  +------------------------------------------------------+  |
|          |                                                            |
+----------+------------------------------------------------------------+
* Ops role only
```

### 3.2 Navigation Flow Diagram

```
[App Shell: Sidebar + Topbar]
  |
  +-- [Dashboard] ----------------------------------------+
  |     - Role-aware metrics cards                        |
  |     - Quick action buttons                            |
  |     - Recent activity feed (My Merchants)             |
  |     - Pending tasks list                              |
  |                                                       |
  +-- [Merchant List] ----> [Merchant Detail] -----------+
  |     |                      |                          |
  |     +-- Search/Filter      +-- [Tab: Activities]      |
  |     +-- Pagination               Timeline view        |
  |     +-- Create New               Add note/call/email  |
  |                            |                          |
  |                            +-- [Tab: Tickets]         |
  |                            |     Ticket table         |
  |                            |     --> [Ticket Sheet]   |
  |                            |                          |
  |                            +-- [Tab: Transactions]    |
  |                            |     Read-only table      |
  |                            |     Date/status filter   |
  |                            |                          |
  |                            +-- [Tab: Tasks]           |
  |                                  Task list            |
  |                                  Create/complete      |
  |                                                       |
  +-- [Ticket List] ----> [Ticket Detail Sheet] ---------+
  |     |                                                 |
  |     +-- Filter: Status/Priority/Assignee             |
  |     +-- Bulk assign (Support/Ops)                    |
  |     +-- Click row opens side sheet                   |
  |                                                       |
  +-- [My Tasks] -----------------------------------------+
  |     |                                                 |
  |     +-- Filter: Status/Priority/Due Date             |
  |     +-- Group by: Merchant / Due Date                |
  |     +-- Quick complete checkbox                      |
  |                                                       |
  +-- [Settings]* ----------------------------------------+
        |                                                 |
        +-- [User Management]                            |
        +-- [System Config]                              |
        * Ops role only
```

---

## 4. Key Screens - ASCII Wireframes

### 4.1 Dashboard (Role-Aware)

```
+--------------------------------------------------------------------------------+
| [Logo] Internal CRM                              [Cmd+K] [Notifications] [JD v]|
+--------+-----------------------------------------------------------------------+
|        |                                                                       |
| [Home] | Dashboard                                                    [Today] |
| ====== |                                                                       |
|        | +------------------------+  +------------------------+               |
| Dash   | | [Card: My Merchants]   |  | [Card: Open Tickets]   |  ...2 more    |
|        | |  +-----------------+   |  |  +-----------------+   |               |
| Merch  | |  |     42          |   |  |  |     12          |   |               |
|        | |  |  merchants      |   |  |  |  tickets        |   |               |
| Tickets| |  +-----------------+   |  |  +-----------------+   |               |
|        | | [+3 from last week]    |  | [4 urgent]             |               |
| Tasks  | +------------------------+  +------------------------+               |
|        |                                                                       |
|--------| +------------------------+  +------------------------+               |
|        | | [Card: Pending Tasks]  |  | [Card: Volume 30d]     |               |
| [Users]| |  +-----------------+   |  |  +-----------------+   |               |
|        | |  |      8          |   |  |  |   $2.4M         |   |               |
|        | |  |  tasks due      |   |  |  |  processed      |   |               |
|        | |  +-----------------+   |  |  +-----------------+   |               |
|        | | [3 overdue]            |  | [+12% vs last month]   |               |
|        | +------------------------+  +------------------------+               |
|        |                                                                       |
|        | +---------------------------------------------------------------------+
|        | | Quick Actions                                                       |
|        | | [+ Add Merchant]  [+ Create Ticket]  [+ Log Activity]  [+ New Task]|
|        | +---------------------------------------------------------------------+
|        |                                                                       |
|        | +----------------------------------+  +-------------------------------+
|        | | [Card: My Pending Tasks]         |  | [Card: Recent Activity]       |
|        | | +------------------------------+ |  | +---------------------------+ |
|        | | | [ ] Follow up Acme Corp  Today| |  | | JD logged call with...   | |
|        | | | [ ] Review Beta Inc   Tomorrow| |  | | 2h ago                    | |
|        | | | [ ] Onboard Gamma LLC  Dec 5  | |  | +---------------------------+ |
|        | | | [ ] Call Delta Corp   Dec 6   | |  | | SM updated ticket #1234  | |
|        | | +------------------------------+ |  | | 3h ago                    | |
|        | | [View All Tasks ->]              |  | +---------------------------+ |
|        | +----------------------------------+  | | JD added note to Beta... | |
|        |                                       | | 5h ago                    | |
|        |                                       | +---------------------------+ |
|        |                                       | [View All Activity ->]       |
|        |                                       +-------------------------------+
+--------+-----------------------------------------------------------------------+
```

**Role-Specific Dashboard Variations:**

| Role | Metric Cards Shown | Quick Actions | Lists |
|------|-------------------|---------------|-------|
| Sales | My Merchants, Pending Tasks, Volume 30d, Recent Activity | Add Merchant, Log Activity, New Task | My Tasks, Recent Activity (my merchants) |
| Support | Open Tickets (mine), Urgent Tickets, Avg Response Time, My Tasks | Create Ticket, Log Activity, New Task | My Tickets, Ticket Queue (unassigned) |
| Ops | All Merchants, All Open Tickets, Total Volume, System Health | All actions + User Management | All Tickets by Priority, All Tasks |

---

### 4.2 Merchant List

```
+--------------------------------------------------------------------------------+
| [Logo] Internal CRM                              [Cmd+K] [Notifications] [JD v]|
+--------+-----------------------------------------------------------------------+
|        |                                                                       |
| [Home] | Merchants                                           [+ New Merchant] |
|        |                                                                       |
| Dash   | +-------------------------------------------------------------------+ |
|        | | [Search: merchant name, ID...]   [Status: All v] [Rep: All v]     | |
| Merch  | +-------------------------------------------------------------------+ |
| ====== |                                                                       |
| Tickets| +-------------------------------------------------------------------+ |
|        | | [Table]                                                           | |
| Tasks  | | +--------+---------------+--------+----------+--------+---------+| |
|        | | |Status  | Merchant      | ID     | Volume   | Tickets| Assigned|| |
|--------| | +--------+---------------+--------+----------+--------+---------+| |
|        | | |[Active]| Acme Corp     | M-1234 | $125,420 | 2 open | J. Doe  || |
| [Users]| | |[Active]| Beta Inc      | M-1235 | $89,100  | 0      | S. Smith|| |
|        | | |[Suspen]| Gamma LLC     | M-1236 | $45,200  | 1 open | J. Doe  || |
|        | | |[Active]| Delta Corp    | M-1237 | $234,500 | 0      | M. Jones|| |
|        | | |[Churnd]| Epsilon Co    | M-1238 | $0       | 0      | --      || |
|        | | |[Active]| Zeta Partners | M-1239 | $67,800  | 3 open | J. Doe  || |
|        | | |        |               |        |          |        |         || |
|        | | +--------+---------------+--------+----------+--------+---------+| |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | Showing 1-25 of 1,247 merchants        [< Prev] [1] [2] [3] ... [Next>]|
|        |                                                                       |
+--------+-----------------------------------------------------------------------+

Column Behaviors:
- Status: Badge with color (Active=green, Suspended=yellow, Churned=gray)
- Merchant: Link to detail page, shows legal name on hover
- Volume: Last 30 days, formatted as currency
- Tickets: Shows count of open tickets, red if > 0
- Assigned: Sales rep name, click to filter
- Row click: Navigate to Merchant Detail
- Row hover: Show quick actions (View, Edit, Add Note)
```

---

### 4.3 Merchant Detail Page

```
+--------------------------------------------------------------------------------+
| [Logo] Internal CRM                              [Cmd+K] [Notifications] [JD v]|
+--------+-----------------------------------------------------------------------+
|        |                                                                       |
| [Home] | Merchants > Acme Corp                                                |
|        |                                                                       |
| Dash   | +-------------------------------------------------------------------+ |
|        | | [Header Card]                                                     | |
| Merch  | | +-------------+  Acme Corp                    [Edit] [Actions v] | |
| ====== | | | ACME        |  M-1234 | Active                                 | |
| Tickets| | | [Logo]      |  Legal: Acme Corporation Inc.                    | |
|        | | +-------------+  Industry: E-commerce | Since: Jan 2023          | |
| Tasks  | +-------------------------------------------------------------------+ |
|        |                                                                       |
|--------| +-------------------------------------------------------------------+ |
|        | | [Tabs: Activities | Tickets (2) | Transactions | Tasks (3)]       | |
| [Users]| +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | +------------------------------------------+  +----------------------+ |
|        | |                                          |  | [Card: Info]         | |
|        | | [Tab Content Area]                       |  | Status: [Active v]   | |
|        | |                                          |  | Monthly Vol: $125K   | |
|        | | See wireframes 4.4-4.7 for each tab     |  | Website: acme.com    | |
|        | |                                          |  +----------------------+ |
|        | |                                          |                          |
|        | |                                          |  +----------------------+ |
|        | |                                          |  | [Card: Contacts]     | |
|        | |                                          |  | +------------------+ | |
|        | |                                          |  | | John Smith [P]   | | |
|        | |                                          |  | | CEO              | | |
|        | |                                          |  | | john@acme.com    | | |
|        | |                                          |  | | (555) 123-4567   | | |
|        | |                                          |  | +------------------+ | |
|        | |                                          |  | | Jane Doe         | | |
|        | |                                          |  | | CFO              | | |
|        | |                                          |  | | jane@acme.com    | | |
|        | |                                          |  | +------------------+ | |
|        | |                                          |  | [+ Add Contact]      | |
|        | |                                          |  +----------------------+ |
|        | |                                          |                          |
|        | |                                          |  +----------------------+ |
|        | |                                          |  | [Card: Assignments]  | |
|        | |                                          |  | Sales: John Doe      | |
|        | |                                          |  | Support: Sue Smith   | |
|        | |                                          |  | [Reassign] (Ops only)| |
|        | |                                          |  +----------------------+ |
|        | +------------------------------------------+  +----------------------+ |
|        |                                                                       |
+--------+-----------------------------------------------------------------------+

Layout Notes:
- Main content: 8 columns (66%)
- Sidebar: 4 columns (33%)
- Tabs show badge counts for items needing attention
- Sidebar cards are collapsible on smaller viewports
```

---

### 4.4 Merchant Detail - Activities Tab

```
+------------------------------------------------------------------------+
| [Tab: Activities] ===================================================  |
|                                                                        |
| +---------------------------+  +------------------------------------+  |
| | [+ Add Note] [+ Log Call] |  | Filter: [All Types v] [All Users v]| |
| +---------------------------+  +------------------------------------+  |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | [Activity Timeline]                                                | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [Call Icon]  Call with John Smith              Today, 2:30 PM  | | |
| | |              by Jane Doe                                       | | |
| | | +------------------------------------------------------------+ | | |
| | | | Discussed Q4 pricing review. John mentioned they're        | | | |
| | | | considering expanding to new markets. Follow-up scheduled  | | | |
| | | | for next week.                                             | | | |
| | | +------------------------------------------------------------+ | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [Note Icon]  Internal Note                     Yesterday, 4:15 PM| |
| | |              by John Doe                                       | | |
| | | +------------------------------------------------------------+ | | |
| | | | Merchant passed compliance review. All documents verified. | | | |
| | | +------------------------------------------------------------+ | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [System]   Status changed: Pending -> Active    Dec 1, 10:00 AM| | |
| | |            by System                                           | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [Email]    Email sent to john@acme.com          Nov 30, 3:45 PM| | |
| | |            by Jane Doe                                         | | |
| | | +------------------------------------------------------------+ | | |
| | | | Subject: Welcome to Our Platform                           | | | |
| | | | Sent welcome email with onboarding instructions...         | | | |
| | | +------------------------------------------------------------+ | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | [Load More...]                                                     | |
| +--------------------------------------------------------------------+ |
|                                                                        |
+------------------------------------------------------------------------+

Activity Types & Icons:
- note: Document icon (blue)
- call: Phone icon (green)
- email: Mail icon (purple)
- meeting: Calendar icon (orange)
- status_change: Refresh icon (gray)
- system: Info icon (gray)
```

**Add Note/Call Modal:**

```
+--------------------------------------------------+
| [Dialog: Log Activity]                     [X]   |
+--------------------------------------------------+
|                                                  |
| Type: [Call v]                                   |
|                                                  |
| Subject:                                         |
| +----------------------------------------------+ |
| | Call with John Smith                         | |
| +----------------------------------------------+ |
|                                                  |
| Notes:                                           |
| +----------------------------------------------+ |
| |                                              | |
| | Discussed Q4 pricing review...               | |
| |                                              | |
| |                                              | |
| +----------------------------------------------+ |
|                                                  |
| Related Contact: [John Smith v] (optional)       |
|                                                  |
|                          [Cancel]  [Save Activity]|
+--------------------------------------------------+
```

---

### 4.5 Merchant Detail - Tickets Tab

```
+------------------------------------------------------------------------+
| [Tab: Tickets (2)] =================================================== |
|                                                                        |
| +------------------------------+  +----------------------------------+ |
| | Status: [All v] Priority: [All v] |  |            [+ Create Ticket] | |
| +------------------------------+  +----------------------------------+ |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | [Table: Support Tickets]                                           | |
| | +--------+--------+----------------------+--------+--------+------+| |
| | |Priority| Ticket | Subject              | Status | Assign | Age  || |
| | +--------+--------+----------------------+--------+--------+------+| |
| | |[!Urgnt]| TKT-1234| Payment processing   |[Open]  | S.Smith| 2d   || |
| | |        |        | failing for subset   |        |        |      || |
| | +--------+--------+----------------------+--------+--------+------+| |
| | |[High] | TKT-1230| Integration webhook  |[In Prg]| J.Jones| 5d   || |
| | |        |        | not firing           |        |        |      || |
| | +--------+--------+----------------------+--------+--------+------+| |
| | |[Medium]| TKT-1215| Question about      |[Reslvd]| S.Smith| 12d  || |
| | |        |        | settlement timing    |        |        |      || |
| | +--------+--------+----------------------+--------+--------+------+| |
| |                                                                    | |
| | Showing 1-3 of 3 tickets                                           | |
| +--------------------------------------------------------------------+ |
|                                                                        |
+------------------------------------------------------------------------+

Row Click -> Opens Ticket Detail Sheet (slides in from right)

Priority Badges:
- Urgent: Red, pulsing dot
- High: Orange
- Medium: Yellow
- Low: Gray

Status Badges:
- Open: Blue
- In Progress: Purple
- Waiting on Customer: Yellow
- Resolved: Green
- Closed: Gray
```

---

### 4.6 Merchant Detail - Transactions Tab

```
+------------------------------------------------------------------------+
| [Tab: Transactions] ================================================== |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | [Card: Transaction Summary - Last 30 Days]                         | |
| | +------------------+  +------------------+  +------------------+    | |
| | | Total Volume     |  | Transaction Cnt  |  | Avg Transaction  |    | |
| | |   $125,420       |  |   1,247          |  |   $100.50        |    | |
| | | [+12% vs prior]  |  | [+8% vs prior]   |  | [-2% vs prior]   |    | |
| | +------------------+  +------------------+  +------------------+    | |
| +--------------------------------------------------------------------+ |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | Filters: [Status: All v] [Date Range: Last 30 days v] [Apply]      | |
| +--------------------------------------------------------------------+ |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | [Table: Transactions] (Read-only)                                  | |
| | +----------+----------+----------+--------+----------+-------------+| |
| | | Date     | Trans ID | Amount   | Status | Method   | Customer    || |
| | +----------+----------+----------+--------+----------+-------------+| |
| | | Dec 3    | TXN-9876 | $150.00  |[Complt]| Visa     | a@email.com || |
| | | Dec 3    | TXN-9875 | $89.50   |[Complt]| Amex     | b@email.com || |
| | | Dec 3    | TXN-9874 | $245.00  |[Pendng]| Visa     | c@email.com || |
| | | Dec 2    | TXN-9870 | $50.00   |[Refund]| Visa     | d@email.com || |
| | | Dec 2    | TXN-9868 | $175.25  |[Failed]| MC       | e@email.com || |
| | +----------+----------+----------+--------+----------+-------------+| |
| |                                                                    | |
| | Showing 1-50 of 1,247              [< Prev] [1] [2] ... [Next >]   | |
| +--------------------------------------------------------------------+ |
|                                                                        |
+------------------------------------------------------------------------+

Status Badges:
- Completed: Green
- Pending: Blue
- Failed: Red
- Refunded: Orange

Note: This is READ-ONLY. No edit actions available.
```

---

### 4.7 Merchant Detail - Tasks Tab

```
+------------------------------------------------------------------------+
| [Tab: Tasks (3)] ===================================================== |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | Show: [All v]  Priority: [All v]  Assignee: [All v]   [+ New Task] | |
| +--------------------------------------------------------------------+ |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | [Task List]                                                        | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [ ] [!High] Follow up on pricing discussion           Dec 5    | | |
| | |     Assigned to: John Doe                                      | | |
| | |     Call John Smith to finalize Q4 pricing agreement           | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [ ] [Medium] Send integration documentation           Dec 8    | | |
| | |     Assigned to: Jane Doe                                      | | |
| | |     Share API docs and webhook setup guide                     | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [ ] [Low] Quarterly business review                   Dec 15   | | |
| | |     Assigned to: John Doe                                      | | |
| | |     Schedule and prepare QBR presentation                      | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| | --- Completed (5) ---  [Show/Hide]                                 | |
| |                                                                    | |
| | +----------------------------------------------------------------+ | |
| | | [x] [Medium] Verify compliance documents              Nov 28   | | |
| | |     Completed by: John Doe on Dec 1                           | | |
| | +----------------------------------------------------------------+ | |
| |                                                                    | |
| +--------------------------------------------------------------------+ |
|                                                                        |
+------------------------------------------------------------------------+

Task Interactions:
- Checkbox: Quick complete (optimistic update)
- Click row: Expand inline for details or open edit sheet
- Priority badge colors match ticket priority
- Overdue tasks show red date badge
```

---

### 4.8 Ticket List (Global View)

```
+--------------------------------------------------------------------------------+
| [Logo] Internal CRM                              [Cmd+K] [Notifications] [JD v]|
+--------+-----------------------------------------------------------------------+
|        |                                                                       |
| [Home] | Support Tickets                                   [+ Create Ticket]  |
|        |                                                                       |
| Dash   | +-------------------------------------------------------------------+ |
|        | | Filters:                                                          | |
| Merch  | | Status: [All v] Priority: [All v] Assignee: [All v] Category:[v] | |
|        | | [Apply Filters]  [Clear]                                          | |
| Tickets| +-------------------------------------------------------------------+ |
| ======= |                                                                       |
| Tasks  | +-------------------------------------------------------------------+ |
|        | | [Table: All Tickets]                                              | |
|--------| | +------+--------+----------+--------------+--------+------+------+| |
|        | | |Prior | Ticket | Merchant | Subject      | Status |Assign| Age  || |
| [Users]| | +------+--------+----------+--------------+--------+------+------+| |
|        | | |[!Urg]| TKT-1234| Acme Corp| Payment proc|[Open]  |S.Smth| 2d   || |
|        | | |[High]| TKT-1233| Beta Inc | API timeout |[InProg]|J.Jone| 3d   || |
|        | | |[Med] | TKT-1232| Gamma LLC| Billing ques|[Wait]  |S.Smth| 4d   || |
|        | | |[Med] | TKT-1231| Delta Co | Settlement  |[Open]  |--    | 5d   || |
|        | | |[Low] | TKT-1230| Acme Corp| Feature req |[Reslvd]|J.Jone| 7d   || |
|        | | +------+--------+----------+--------------+--------+------+------+| |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | [ ] Select All  |  With Selected: [Assign To v] [Change Status v]    |
|        |                                                                       |
|        | Showing 1-25 of 89 tickets          [< Prev] [1] [2] [3] ... [Next>] |
|        |                                                                       |
+--------+-----------------------------------------------------------------------+

Features:
- Bulk selection for batch operations (Support/Ops only)
- Click merchant name: Navigate to merchant detail
- Click ticket row: Open Ticket Detail Sheet
- Unassigned tickets highlighted (Support queue)
- Sortable columns: Priority, Age, Status
```

---

### 4.9 Ticket Detail Sheet

```
+--------------------------------------------------+
| [Sheet: Ticket TKT-1234]                   [X]   |
+--------------------------------------------------+
|                                                  |
| Payment processing failing for subset of cards   |
| +----------------------------------------------+ |
| | Merchant: Acme Corp (M-1234)      [View ->]  | |
| | Category: Technical                          | |
| | Created: Dec 1, 2024 by John Smith           | |
| +----------------------------------------------+ |
|                                                  |
| +----------------------------------------------+ |
| | Status: [Open v]     Priority: [Urgent v]    | |
| | Assigned: [Sue Smith v]                      | |
| +----------------------------------------------+ |
|                                                  |
| Description:                                     |
| +----------------------------------------------+ |
| | Customer reports that Visa cards ending in   | |
| | 4xxx are failing with error code E-501.      | |
| | Started happening yesterday around 3pm.      | |
| | Affecting approximately 15% of transactions. | |
| +----------------------------------------------+ |
|                                                  |
| +----------------------------------------------+ |
| | [Ticket Activity Timeline]                   | |
| |                                              | |
| | +------------------------------------------+ | |
| | | Sue Smith changed status to Open  2d ago | | |
| | +------------------------------------------+ | |
| | | John Doe added note              1d ago  | | |
| | | "Escalated to payments team"             | | |
| | +------------------------------------------+ | |
| | | Sue Smith added note             4h ago  | | |
| | | "Identified issue with BIN routing"      | | |
| | +------------------------------------------+ | |
| +----------------------------------------------+ |
|                                                  |
| Add Update:                                      |
| +----------------------------------------------+ |
| |                                              | |
| +----------------------------------------------+ |
|                                                  |
| [ ] Notify merchant contact                      |
|                                                  |
|              [Add Note]  [Resolve Ticket]        |
+--------------------------------------------------+
```

---

### 4.10 My Tasks

```
+--------------------------------------------------------------------------------+
| [Logo] Internal CRM                              [Cmd+K] [Notifications] [JD v]|
+--------+-----------------------------------------------------------------------+
|        |                                                                       |
| [Home] | My Tasks                                              [+ New Task]   |
|        |                                                                       |
| Dash   | +-------------------------------------------------------------------+ |
|        | | Filters: [All Statuses v] [All Priorities v]  Group by: [Due Date v]|
| Merch  | +-------------------------------------------------------------------+ |
|        |                                                                       |
| Tickets| +-------------------------------------------------------------------+ |
|        | | OVERDUE (2)                                                       | |
| Tasks  | | +---------------------------------------------------------------+ | |
| ======= | | | [!] [ ] [High] Follow up Acme pricing        Dec 1 (2d late) | | |
|        | | |     Merchant: Acme Corp                                       | | |
|--------| | +---------------------------------------------------------------+ | |
|        | | | [!] [ ] [Med] Review Beta contract            Dec 2 (1d late) | | |
| [Users]| | |     Merchant: Beta Inc                                        | | |
|        | | +---------------------------------------------------------------+ | |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | +-------------------------------------------------------------------+ |
|        | | TODAY (3)                                                         | |
|        | | +---------------------------------------------------------------+ | |
|        | | | [ ] [High] Call Gamma about expansion           Today         | | |
|        | | |     Merchant: Gamma LLC                                       | | |
|        | | +---------------------------------------------------------------+ | |
|        | | | [ ] [Med] Send onboarding docs to Delta         Today         | | |
|        | | |     Merchant: Delta Corp                                      | | |
|        | | +---------------------------------------------------------------+ | |
|        | | | [ ] [Low] Update CRM notes for Epsilon          Today         | | |
|        | | |     Merchant: Epsilon Co                                      | | |
|        | | +---------------------------------------------------------------+ | |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | +-------------------------------------------------------------------+ |
|        | | THIS WEEK (5)                                                     | |
|        | | ...                                                               | |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
|        | +-------------------------------------------------------------------+ |
|        | | COMPLETED (12)  [Show/Hide]                                       | |
|        | +-------------------------------------------------------------------+ |
|        |                                                                       |
+--------+-----------------------------------------------------------------------+

Features:
- Grouped by due date (Overdue, Today, This Week, Later, No Date)
- Quick complete checkbox with optimistic update
- Click merchant name: Navigate to merchant
- Click task row: Inline expand or edit sheet
- Overdue tasks highlighted in red section
- Completed tasks collapsed by default
```

---

## 5. Component Specifications

### 5.1 Reusable Components (Mapped to shadcn/ui)

| Component | shadcn Base | Purpose | Props/Variants |
|-----------|-------------|---------|----------------|
| **DataTable** | Table + custom | Paginated, sortable table | columns, data, pagination, onSort, onRowClick, selectable |
| **SearchInput** | Input + Command | Debounced search with suggestions | placeholder, onSearch, suggestions |
| **StatusBadge** | Badge | Colored status indicators | status, variant (merchant/ticket/transaction) |
| **PriorityBadge** | Badge | Priority with icon | priority (low/medium/high/urgent) |
| **UserAvatar** | Avatar | User display with fallback | user, size, showName |
| **ActivityItem** | Card | Timeline activity entry | activity, showMerchant |
| **TaskItem** | custom | Checkable task with details | task, onComplete, onEdit |
| **FilterBar** | multiple | Combined filter controls | filters, onApply, onClear |
| **Pagination** | custom | Page navigation | currentPage, totalPages, onPageChange |
| **EmptyState** | custom | No data placeholder | icon, title, description, action |
| **LoadingSkeleton** | Skeleton | Loading placeholder | variant (table/card/list) |
| **ConfirmDialog** | AlertDialog | Destructive action confirm | title, description, onConfirm |
| **SlideSheet** | Sheet | Slide-in detail panels | title, children, side (right) |
| **CommandPalette** | Command | Global search/actions | Cmd+K trigger |
| **MetricCard** | Card | Dashboard stats display | title, value, change, icon |
| **ContactCard** | Card | Contact information | contact, onEdit, isPrimary |

### 5.2 Form Components

| Form | Fields | Validation | Submit Action |
|------|--------|------------|---------------|
| **CreateMerchantForm** | name, legalName, merchantId, industry, website | Required: name, merchantId | POST /merchants |
| **EditMerchantForm** | Same as create + status | Required: name, merchantId | PATCH /merchants/:id |
| **CreateContactForm** | firstName, lastName, email, phone, title, isPrimary | Required: firstName, lastName, email | POST /contacts |
| **CreateTicketForm** | merchantId, subject, description, priority, category | Required: merchantId, subject, priority | POST /tickets |
| **CreateActivityForm** | type, subject, description, relatedContact | Required: type, description | POST /activities |
| **CreateTaskForm** | merchantId, title, description, priority, dueDate, assignee | Required: merchantId, title | POST /tasks |
| **EditTaskForm** | Same as create + status | Required: merchantId, title | PATCH /tasks/:id |

### 5.3 Data Tables Configuration

**Merchant List Table:**
```
Columns:
- status (Badge, 80px, sortable)
- merchant_name (Link, flex, sortable, searchable)
- merchant_id (Text, 120px)
- monthly_volume (Currency, 120px, sortable, right-align)
- open_tickets (Number+Badge, 100px)
- assigned_sales_rep (Avatar+Name, 150px, filterable)
- last_activity_at (RelativeTime, 120px, sortable)

Row Actions: View, Edit, Add Note (hover)
Click: Navigate to detail
```

**Ticket List Table:**
```
Columns:
- checkbox (Select, 40px) - Support/Ops only
- priority (Badge, 80px, sortable)
- ticket_number (Text, 100px)
- merchant_name (Link, 150px, filterable)
- subject (Text, flex)
- status (Badge, 120px, sortable, filterable)
- assigned_to (Avatar, 120px, filterable)
- created_at (RelativeTime, 100px, sortable)

Row Actions: Assign, Change Status (hover)
Click: Open Sheet
Bulk Actions: Assign To, Change Status
```

**Transaction Table:**
```
Columns:
- transaction_date (DateTime, 150px, sortable)
- transaction_id (Text, 120px)
- amount (Currency, 100px, right-align, sortable)
- status (Badge, 100px, filterable)
- payment_method (Text, 100px)
- customer_email (Text, flex)

No row actions (read-only)
No click action
```

---

## 6. Interaction Patterns & States

### 6.1 Loading States

| Context | Loading Pattern |
|---------|-----------------|
| Initial page load | Full skeleton matching layout |
| Table data loading | Table skeleton with 5 placeholder rows |
| Card content | Card with skeleton lines |
| Infinite scroll | Spinner at bottom of list |
| Action in progress | Button with spinner, disabled |
| Sheet opening | Sheet with content skeleton |

### 6.2 Empty States

| Context | Empty State Content |
|---------|---------------------|
| Merchant list (no results) | "No merchants found" + clear filters CTA |
| Merchant list (filtered, no results) | "No merchants match your filters" + clear filters |
| Activities tab (new merchant) | "No activity yet" + "Log your first activity" CTA |
| Tickets tab (no tickets) | "No support tickets" + "Create ticket" CTA |
| Tasks (all complete) | "All caught up!" + celebratory icon |
| Search (no results) | "No results for [query]" + suggestions |

### 6.3 Error States

| Error Type | Display Pattern |
|------------|-----------------|
| Page load failure | Full page error with retry button |
| API error (mutation) | Toast notification with error message |
| Validation error | Inline field errors + form summary |
| Permission denied | Toast + redirect to safe page |
| Not found | 404 page with navigation options |
| Network offline | Banner at top, disable mutations |

### 6.4 Permission States

| Element | No Permission Behavior |
|---------|------------------------|
| Create buttons | Hidden (not disabled) |
| Edit buttons | Hidden |
| Status dropdowns | Read-only badge display |
| Bulk action bar | Hidden for non-authorized roles |
| Settings menu | Hidden for non-Ops |
| Reassign controls | Hidden for non-Ops |

### 6.5 Core Interaction Patterns

**Inline Edit vs Modal Edit:**
- Simple fields (status, assignee): Inline dropdown
- Complex edits (full merchant info): Modal dialog
- Notes/descriptions: Inline expand + edit in place

**Bulk Actions:**
- Available on Ticket List for Support/Ops
- Select via checkbox, actions appear in sticky bar
- Confirm dialog for destructive actions

**Filter/Search Behavior:**
- Search is debounced (300ms)
- Filters apply immediately on change
- URL state preserves filters on navigation
- Clear filters button when any active

**Keyboard Shortcuts:**
- `Cmd/Ctrl + K`: Open command palette
- `Cmd/Ctrl + N`: New (context-aware: merchant, ticket, task)
- `Escape`: Close modal/sheet
- `Enter` on table row: Open detail
- `Arrow keys`: Navigate table rows (when focused)

**Optimistic Updates:**
- Task completion checkbox
- Status changes
- Rollback on API failure with toast notification

---

## 7. Role-Based UI Variations

### 7.1 Navigation Visibility

| Menu Item | Sales | Support | Ops |
|-----------|-------|---------|-----|
| Dashboard | Yes | Yes | Yes |
| Merchants | Yes | Yes | Yes |
| Tickets | Yes | Yes | Yes |
| My Tasks | Yes | Yes | Yes |
| Settings | No | No | Yes |
| User Management | No | No | Yes |

### 7.2 Dashboard Metrics

| Metric | Sales | Support | Ops |
|--------|-------|---------|-----|
| My Merchants | Yes (assigned) | Yes (assigned) | Yes (all) |
| Open Tickets | No | Yes (all) | Yes (all) |
| My Pending Tasks | Yes | Yes | Yes |
| Volume 30d | Yes (my merchants) | No | Yes (all) |
| Avg Response Time | No | Yes | Yes |
| Unassigned Tickets | No | Yes | Yes |
| System Health | No | No | Yes |

### 7.3 Action Buttons Visibility

| Action | Sales | Support | Ops |
|--------|-------|---------|-----|
| Create Merchant | Yes | No | Yes |
| Edit Merchant | Yes (assigned) | No | Yes |
| Create Contact | Yes (assigned) | No | Yes |
| Create Ticket | Yes | Yes | Yes |
| Edit Ticket | No | Yes | Yes |
| Assign Ticket | No | Yes | Yes |
| Create Task | Yes | Yes | Yes |
| Edit Task | Yes (assigned/created) | Yes (assigned/created) | Yes |
| Add Activity | Yes | Yes | Yes |
| Reassign Merchant | No | No | Yes |
| Manage Users | No | No | Yes |
| Bulk Ticket Actions | No | Yes | Yes |

### 7.4 Data Visibility

| Data | Sales | Support | Ops |
|------|-------|---------|-----|
| All Merchants | Read all, Edit assigned | Read all | Full access |
| Contacts | Full (assigned merchants) | Read only | Full access |
| Transactions | Read only | Read only | Read only |
| Tickets | Read all, Create | Full access | Full access |
| Activities | Full access | Full access | Full access |
| Tasks | Own + assigned merchant | Own + created | Full access |
| User List | Read only | Read only | Full access |

---

## 8. Command Palette Specification

```
+----------------------------------------------------------+
| [Cmd+K Search]                                           |
| +------------------------------------------------------+ |
| | > Search merchants, tickets, or type a command...    | |
| +------------------------------------------------------+ |
|                                                          |
| QUICK ACTIONS                                            |
| +------------------------------------------------------+ |
| | [+] New Merchant                           Cmd+Shift+M | |
| | [+] Create Ticket                          Cmd+Shift+T | |
| | [+] Add Task                               Cmd+Shift+K | |
| | [+] Log Activity                           Cmd+Shift+A | |
| +------------------------------------------------------+ |
|                                                          |
| NAVIGATION                                               |
| +------------------------------------------------------+ |
| | [>] Go to Dashboard                              Cmd+1 | |
| | [>] Go to Merchants                              Cmd+2 | |
| | [>] Go to Tickets                                Cmd+3 | |
| | [>] Go to My Tasks                               Cmd+4 | |
| +------------------------------------------------------+ |
|                                                          |
| RECENT                                                   |
| +------------------------------------------------------+ |
| | Acme Corp                                    Merchant | |
| | TKT-1234: Payment processing...               Ticket  | |
| | Beta Inc                                     Merchant | |
| +------------------------------------------------------+ |
+----------------------------------------------------------+

Search Results (as user types):
- Merchants matching name or ID
- Tickets matching number or subject
- Contacts matching name or email
- Actions matching command
```

---

## 9. Responsive Considerations (Desktop-First)

While desktop-first (1280px+), the design degrades gracefully:

| Breakpoint | Layout Adjustments |
|------------|-------------------|
| 1280px+ | Full layout as designed |
| 1024px-1279px | Sidebar collapses to icons, sidebar cards stack |
| 768px-1023px | Sidebar becomes hamburger menu, single-column detail |
| < 768px | Not primary target; basic mobile navigation |

**Key Responsive Patterns:**
- Sidebar: Collapsible to icon-only mode
- Detail page sidebar cards: Move below main content on narrow screens
- Tables: Horizontal scroll with sticky first column
- Sheets: Full-screen on narrow viewports
- Command palette: Reduced padding on smaller screens

---

## 10. Accessibility Considerations

- All interactive elements keyboard accessible
- Focus management when opening/closing modals and sheets
- ARIA labels on icon-only buttons
- Status badges include screen-reader text
- Skip links for main content
- High contrast mode support via CSS custom properties
- Form labels associated with inputs
- Error messages linked to form fields
- Loading states announced to screen readers

---

## 11. Implementation Priority

### Phase 1: Core Navigation & Layout
1. App shell (sidebar, header, routing)
2. Authentication flow
3. Command palette

### Phase 2: Merchant Module
1. Merchant list with search/filter
2. Merchant detail page structure
3. Activities tab
4. Contacts sidebar

### Phase 3: Tickets & Tasks
1. Tickets tab on merchant
2. Ticket list (global)
3. Ticket detail sheet
4. Tasks tab on merchant
5. My Tasks page

### Phase 4: Dashboard & Polish
1. Dashboard with role-aware metrics
2. Transactions tab (read-only)
3. Empty states and loading skeletons
4. Keyboard shortcuts
5. Error handling

### Phase 5: Ops Features
1. User management (Ops only)
2. Bulk actions
3. Audit logging display

---

*Document Version: 1.0*
*Last Updated: December 2024*
*Compatible with Technical Design v1.0*
