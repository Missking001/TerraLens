# SKILL.md — Component Builder

**Skill:** `component-builder`
**Scope:** Building any new React component in TerraLens
**Trigger:** Any time a new `.tsx` component file needs to be created

> Before using this skill, confirm you have read:
> - `.agents/rules/design-system.md`
> - `.agents/rules/code-style.md`
> - `.agents/rules/architecture.md`

---

## When to Use This Skill

Use this skill whenever you are asked to:
- Create a new UI component from scratch
- Build a page section as a reusable component
- Scaffold a primitive (Button, Input, Modal, Toast)
- Build a feature-specific component (PhotoCard, UploadZone, ReportSection)

---

## Step 1 — Classify the Component

Before writing any code, classify the component into one of these four categories:

| Type | Description | Location |
|---|---|---|
| **Primitive / UI** | Single-purpose, stateless display element | `components/ui/` |
| **Feature** | Domain-specific component tied to a TerraLens feature | `components/{feature}/` |
| **Layout** | Structural component (nav, sidebar, page shell) | `components/layout/` |
| **Page** | Full page component used in `app/` routing | `app/{route}/page.tsx` |

**Feature folders:**
- `components/photos/` — PhotoCard, PhotoGrid, UploadZone, TagChip
- `components/report/` — ReportPreview, ReportSection, PhotoSection
- `components/clients/` — ClientCard, ClientList, ClientForm
- `components/ui/` — Button, Input, Textarea, Modal, Toast, Badge, Progress

---

## Step 2 — Determine Server vs Client

Ask: does this component need any of the following?
- `useState` or `useReducer`
- `useEffect` or other React hooks
- Browser APIs (window, document, localStorage)
- Event handlers (onClick, onChange, onDrop)
- Zustand store access
- Real-time updates

**If yes to any → Client Component.** Add `'use client'` as the first line.
**If no → Server Component.** No directive needed.

**Rule:** Prefer Server Components. If only a small part needs interactivity,
split the component — keep the wrapper as a Server Component and extract only
the interactive part as a Client Component.

### Data Fetching — Use TanStack Query
For Client Components that fetch or mutate data:

```typescript
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export function ReportList() {
  const queryClient = useQueryClient()
  
  const { data: reports, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: fetchReports,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteReport,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['reports'] })
      const previous = queryClient.getQueryData(['reports'])
      queryClient.setQueryData(['reports'], (old) => old.filter(r => r.reportId !== id))
      return { previous }
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['reports'], context?.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })

  if (isLoading) return <ReportListSkeleton />
  
  return reports.map(r => <ReportCard key={r.reportId} onDelete={() => deleteMutation.mutate(r.reportId)} />)
}
```

> **Note:** Use mutations with `onMutate` for optimistic updates — never block UI on server response.

---

## Step 3 — Define the Props Interface

Define a TypeScript props interface before writing any JSX.

```typescript
// Always explicit — never implicit or `any`
interface PhotoCardProps {
  photo: Photo                          // From types/index.ts
  onTagChange: (tag: CategoryTag) => void
  onNoteChange: (note: string) => void
  onRemove: (photoId: string) => void
  className?: string                    // Optional className for layout overrides
}
```

**Rules:**
- Required props first, optional props last
- Use types from `types/index.ts` — never redefine shared types in component files
- All event handler props named `on` + PascalCase action: `onTagChange`, `onRemove`
- Include optional `className` prop on all components that render a root HTML element

### Forms — Use React Hook Form
For any form component, integrate with React Hook Form + Zod:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

interface CreateReportFormData {
  clientId: string
  title: string
  template: ReportTemplate
  surveyDate: string
}

export function CreateReportForm() {
  const form = useForm<CreateReportFormData>({
    resolver: zodResolver(CreateReportSchema),
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Input {...form.register('title')} error={form.formState.errors.title?.message} />
      <Select {...form.register('template')} error={form.formState.errors.template?.message} />
      <Button type="submit" loading={form.formState.isSubmitting}>
        Create Report
      </Button>
    </form>
  )
}
```

---

## Step 4 — Component File Structure

Follow this exact structure for every component file:

```typescript
'use client' // Only if client component (Step 2)

// ─── 1. External imports ─────────────────────────────────────────────────────
import { useState } from 'react'
import { Tag, Trash2, AlertTriangle } from 'lucide-react'

// ─── 2. Internal imports ─────────────────────────────────────────────────────
import { TagChip } from '@/components/photos/TagChip'
import { Button } from '@/components/ui/Button'

// ─── 3. Type imports ──────────────────────────────────────────────────────────
import type { Photo, CategoryTag } from '@/types'

// ─── 4. Props interface ───────────────────────────────────────────────────────
interface PhotoCardProps {
  photo: Photo
  onTagChange: (tag: CategoryTag) => void
  onNoteChange: (note: string) => void
  onRemove: (photoId: string) => void
  className?: string
}

// ─── 5. Component ─────────────────────────────────────────────────────────────
export function PhotoCard({ photo, onTagChange, onNoteChange, onRemove, className }: PhotoCardProps) {
  // a. State (if client component)
  const [isHovered, setIsHovered] = useState(false)

  // b. Derived values
  const isComplete = Boolean(photo.category && photo.fieldNote)
  const isFlagged = photo.status === 'flagged'

  // c. Handlers
  function handleTagChange(tag: CategoryTag) {
    onTagChange(tag)
  }

  function handleRemove() {
    onRemove(photo.photoId)
  }

  // d. Render
  return (
    <div
      className={[styles.card, isFlagged && styles.flagged, className].filter(Boolean).join(' ')}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Photo thumbnail */}
      {/* Tag chip */}
      {/* Status badge */}
    </div>
  )
}
```

---

## Step 5 — Create the CSS Module

Create a corresponding `.module.css` file in the same directory.

```css
/* components/photos/PhotoCard.module.css */

.card {
  width: 200px;
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  overflow: hidden;
  transition: box-shadow var(--transition-fast);
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-md);
}

/* Status variants */
.flagged {
  border-color: var(--color-warning);
}

.complete {
  border-color: var(--color-success);
}

/* Never use hardcoded hex or px values — always use tokens */
```

**CSS Rules:**
- Class names in camelCase: `.photoCard`, `.uploadZone`, `.statusBadge`
- All colours via `var(--color-*)` tokens
- All spacing via `var(--space-*)` tokens
- All border-radius via `var(--border-radius-*)` tokens
- All shadows via `var(--shadow-*)` tokens
- Media queries: `@media (max-width: 1279px)` (tablet), `@media (max-width: 767px)` (mobile)

---

## Step 6 — Accessibility Checklist

Before the component is complete, verify all of the following:

- [ ] All interactive elements are keyboard accessible (Tab, Enter, Space, Escape)
- [ ] All interactive elements without visible text have `aria-label`
- [ ] All `<img>` elements have descriptive `alt` attributes (decorative = `alt=""`)
- [ ] All `<input>` and `<textarea>` elements have an associated `<label>`
- [ ] Error states use `role="alert"` or `aria-live="polite"`
- [ ] Disabled state uses the HTML `disabled` attribute — not just visual styling
- [ ] Focus ring is visible: `outline: 2px solid var(--color-primary); outline-offset: 2px`
- [ ] Touch targets minimum 44px × 44px height (for tablet support)
- [ ] `prefers-reduced-motion` respected — wrap animations in:
  ```css
  @media (prefers-reduced-motion: no-preference) {
    .card { transition: box-shadow var(--transition-fast); }
  }
  ```

### Loading States — Use Skeleton Components
Always show a skeleton matching the exact layout of loaded content:

```typescript
// Don't:
if (isLoading) return <Spinner />

// Do:
if (isLoading) return <PhotoGridSkeleton />

// PhotoGridSkeleton.module.css — exact match to PhotoGrid layout
.skeletonItem {
  background: var(--skeleton-bg);
  animation: shimmer var(--skeleton-animation) infinite;
}
```

### Error States — Wrap in Error Boundary
For complex data components, wrap with ErrorBoundary:

```typescript
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

export function ReportView({ reportId }: { reportId: string }) {
  return (
    <ErrorBoundary
      fallback={<ReportError reportId={reportId} />}
      onReset={() => queryClient.invalidateQueries({ queryKey: ['reports', reportId] })}
    >
      <ReportContent reportId={reportId} />
    </ErrorBoundary>
  )
}
```

---

## Step 7 — Export the Component

Export named (not default) from the component file:
```typescript
export function PhotoCard(...) { ... }   // ✓ Named export
export default function PhotoCard(...) { } // ✗ Never default export components
```

Add to the folder's `index.ts` barrel file:
```typescript
// components/photos/index.ts
export { PhotoCard } from './PhotoCard'
export { PhotoGrid } from './PhotoGrid'
export { UploadZone } from './UploadZone'
export { TagChip } from './TagChip'
```

---

## Step 8 — Add Tests

Create co-located test files for all components:

```typescript
// components/photos/PhotoCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { PhotoCard } from './PhotoCard'

describe('PhotoCard', () => {
  const mockPhoto: Photo = {
    photoId: '123',
    reportId: '456',
    fileName: 'test.jpg',
    fileSize: 1000,
    fileUrl: 'https://...',
    category: 'crop_health',
    status: 'pending',
    sortOrder: 0,
    uploadedAt: '2026-04-28T00:00:00Z',
  }

  it('renders photo filename', () => {
    render(<PhotoCard photo={mockPhoto} />)
    expect(screen.getByText('test.jpg')).toBeInTheDocument()
  })

  it('calls onRemove when delete clicked', () => {
    const onRemove = vi.fn()
    render(<PhotoCard photo={mockPhoto} onRemove={onRemove} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onRemove).toHaveBeenCalledWith('123')
  })

  it('shows error state correctly', () => {
    const flaggedPhoto = { ...mockPhoto, status: 'flagged' as const }
    render(<PhotoCard photo={flaggedPhoto} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
```

**Rules:**
- Test files co-locate with source: `Component.test.tsx` beside `Component.tsx`
- Use `@testing-library/react` for unit/component tests
- Mock external dependencies (stores, API calls)
- Use `data-testid` for complex queries
- Name tests descriptively: `should show error when field note is empty`

---

## Component Checklist (Complete Before Shipping)

- [ ] Classified correctly (primitive / feature / layout / page)
- [ ] Server or Client Component determined correctly
- [ ] Props interface defined with explicit types — no `any`
- [ ] File structure follows the prescribed order
- [ ] CSS Module created alongside the component
- [ ] All colours, spacing, and radii use CSS tokens — no hardcoded values
- [ ] Accessibility checklist passed
- [ ] Named export used
- [ ] Added to folder's `index.ts` barrel
- [ ] Component does not call the Claude API directly
- [ ] Component does not access the database directly

---

## Reference: Common TerraLens Components

| Component | Type | Key Props |
|---|---|---|
| `Button` | Primitive | `variant`, `size`, `loading`, `disabled`, `onClick` |
| `Input` | Primitive | `label`, `error`, `maxLength`, `onChange` |
| `Textarea` | Primitive | `label`, `maxLength`, `showCount`, `onChange` |
| `Modal` | Primitive | `isOpen`, `onClose`, `title`, `destructive` |
| `Toast` | Primitive | `type`, `message`, `onDismiss` |
| `TagChip` | Primitive | `category`, `size` |
| `PhotoCard` | Feature | `photo`, `onTagChange`, `onNoteChange`, `onRemove` |
| `PhotoGrid` | Feature | `photos`, `onPhotoUpdate`, `onPhotoRemove` |
| `UploadZone` | Feature | `reportId`, `onUploadComplete`, `currentCount` |
| `ReportPreview` | Feature | `report`, `photos`, `onSectionReorder`, `onContentEdit` |
| `ReportSection` | Feature | `photo`, `onEdit`, `onDelete`, `onDragHandle` |
| `ClientCard` | Feature | `client`, `reportCount`, `onSelect` |
| `TopNav` | Layout | `reportTitle`, `user` |
| `Sidebar` | Layout | `activeRoute` |

---

*TerraLens — skills/component-builder/SKILL.md v2.0 — April 2026*