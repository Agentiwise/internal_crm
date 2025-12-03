# Create UI Component

Create a new React UI component for the Internal Merchant CRM.

**Arguments:**
- `$ARGUMENTS` - Component name and description in format: `ComponentName: description of the component`

## Instructions

You are creating a new UI component for the Internal Merchant CRM. Follow these steps carefully:

### Step 1: Parse Arguments

Parse the arguments to extract:
- **Component Name**: The PascalCase component name (e.g., `MerchantCard`, `TicketStatusBadge`)
- **Description**: What the component should do

Arguments provided: `$ARGUMENTS`

### Step 2: Reference Design Documents

Before writing any code, you MUST read and analyze these design documents:

1. **Read `UIUX_DESIGN.md`** - Contains:
   - Screen layouts and wireframes
   - Component specifications (Section 5)
   - Interaction patterns and states (Section 6)
   - Role-based UI variations (Section 7)

2. **Read `TECHNICAL_DESIGN.md`** - Contains:
   - Database schema and types
   - React component hierarchy (Section 4)
   - Data fetching patterns (Section 5)
   - TypeScript interfaces

Extract relevant information for this component:
- Related wireframes or component specs
- Data types and props the component needs
- Interaction patterns (loading, empty, error states)
- Related shadcn/ui base components to use

### Step 3: Determine Component Location

Based on the component name and purpose, determine the correct file path:

**Feature Components** (specific to a feature):
- `src/features/merchants/components/` - Merchant-related components
- `src/features/tickets/components/` - Ticket-related components
- `src/features/tasks/components/` - Task-related components
- `src/features/activities/components/` - Activity-related components
- `src/features/dashboard/components/` - Dashboard-specific components
- `src/features/auth/components/` - Auth-related components

**Tab Components** (for merchant detail tabs):
- `src/features/merchants/components/tabs/` - Tab content components

**Shared Components** (reusable across features):
- `src/shared/components/` - Reusable business components (DataTable, SearchInput, etc.)
- `src/shared/components/ui/` - Base UI primitives (only for extending shadcn/ui)

### Step 4: Analyze Existing Patterns

Look at existing components in the target directory to understand:
- Import patterns and aliases (`@/shared/components/ui/`, `@/lib/utils`)
- TypeScript interface naming conventions
- Component structure (props interface, loading states, empty states)
- Styling patterns (Tailwind CSS classes)

### Step 5: Create the Component

Create the component file following these conventions:

```typescript
// Standard import order:
// 1. React imports
// 2. Third-party imports (react-router-dom, @tanstack/react-query)
// 3. UI components from @/shared/components/ui/
// 4. Custom hooks from @/features/*/hooks/ or @/shared/hooks/
// 5. Utils from @/lib/
// 6. Types from @/lib/database.types

// Props interface with descriptive JSDoc comments
interface ComponentNameProps {
  // Required props first
  // Optional props after
}

// Named export (not default)
export function ComponentName({ ...props }: ComponentNameProps) {
  // 1. Hooks at the top
  // 2. Derived state
  // 3. Loading state handling
  // 4. Empty state handling
  // 5. Main render
}
```

**Required patterns:**
- Use named exports (`export function`)
- Include TypeScript interface for props
- Handle loading states with `<Skeleton />` components
- Handle empty states with helpful messages
- Use Tailwind CSS for styling
- Import UI components from `@/shared/components/ui/`

### Step 6: Create Associated Hook (if needed)

If the component needs data fetching, create a hook in the appropriate hooks directory:
- `src/features/[feature]/hooks/use[ComponentName].ts`

Follow the React Query patterns from `TECHNICAL_DESIGN.md`:
```typescript
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export function useComponentData(params) {
  return useQuery({
    queryKey: ['component-data', params],
    queryFn: async () => {
      // Supabase query
    },
  })
}
```

### Step 7: Update Exports (if applicable)

If adding to a directory with an `index.ts` barrel file, add the export.


### Step 7: Invoke the ui-ux-reviewer subagent to test the component functionality using playwright
- test the component using the subagent
- take the feedback from the ui ux reviewer subagent and improve the functionality of the component

## Output Requirements

After creating the component:
1. Show the full file path where the component was created
2. Explain what design patterns from the docs were applied
3. List any additional files creat
ed (hooks, types)
4. Suggest how to use the component with an example import

## Example Usage

```
/ui-component MerchantStatusBadge: A badge component that displays merchant status with appropriate colors (active=green, suspended=yellow, churned=gray)
```

```
/ui-component ActivityTimeline: A timeline component showing merchant activities with filtering by type and infinite scroll
```

```
/ui-component TaskCheckbox: An optimistic checkbox for completing tasks with loading state
```

