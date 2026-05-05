---
trigger: always_on
---

# code-style.md — TerraLens Coding Standards

> Read this before writing any TypeScript, React, CSS, or SQL.
> These rules are binding. The agent must follow them without exception.

---

## 1. Language & Tooling

- **TypeScript everywhere** — no `.js` files in `app/`, `components/`, `lib/`, `hooks/`, `store/`
- **Strict mode enabled** — `"strict": true` in `tsconfig.json`
- **ESLint + Prettier** — all code must pass lint before commit
- **No `any`** — use `unknown` and narrow with type guards, or define an explicit type

---

## 2. File & Folder Naming

| Type | Convention | Example |
|---|---|---|
| React components | PascalCase | `PhotoCard.tsx`, `UploadZone.tsx` |
| Hooks | camelCase, `use` prefix | `useUpload.ts`, `useGeneration.ts` |
| Utility / lib files | camelCase | `generate.ts`, `upload.ts` |
| Stores | camelCase, `Store` suffix | `uploadStore.ts`, `reportStore.ts` |
| Types file | `index.ts` in `/types` | `types/index.ts` |
| Route handlers | `route.ts` (Next.js convention) | `app/api/reports/route.ts` |
| Pages | `page.tsx` (Next.js convention) | `app/reports/new/page.tsx` |
| Drizzle migrations | `001_create_users.sql` (numbered) | `lib/db/migrations/001_create_users.sql` |
| CSS | kebab-case class names (if used) | `.photo-card`, `.upload-zone` |

---

## 3. TypeScript Rules

### Shared Types
All shared interfaces and types live in `types/index.ts`. Never define types inline
in component files if they are used in more than one place.

```typescript
// types/index.ts — canonical types

export type CategoryTag =
  | 'crop_health'
  | 'boundary_marker'
  | 'erosion'
  | 'infrastructure_damage';

export type ReportTemplate =
  | 'agriculture'
  | 'construction'
  | 'environmental';

export type ReportStatus = 'draft' | 'generated' | 'exported';
export type PhotoStatus = 'pending' | 'generated' | 'flagged';

export interface User {
  userId: string;
  email: string;
  fullName: string;
  organisation?: string;
  createdAt: string;
}

export interface Client {
  clientId: string;
  userId: string;
  clientName: string;
  contactEmail?: string;
  createdAt: string;
}

export interface Report {
  reportId: string;
  clientId: string;
  userId: string;
  title: string;
  template: ReportTemplate;
  surveyDate: string;
  status: ReportStatus;
  version: number;
  summary?: string;
  closingRemarks?: string;
  createdAt: string;
  exportedAt?: string;
}

export interface Photo {
  photoId: string;
  reportId: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  category?: CategoryTag;
  fieldNote?: string;
  caption?: string;
  finding?: string;
  recommendation?: string;
  sortOrder: number;
  status: PhotoStatus;
  uploadedAt: string;
}

export interface ReportVersion {
  versionId: string;
  reportId: string;
  versionNumber: number;
  snapshotJson: Record<string, unknown>;
  pdfUrl?: string;
  createdAt: string;
}
```

### Naming Conventions
- **Interfaces** — PascalCase, no `I` prefix: `Report`, `Photo`, `Client`
- **Type aliases** — PascalCase: `CategoryTag`, `ReportStatus`
- **Enums** — avoided; use union types instead (see above)
- **Database column names** — `snake_case` in SQL, converted to `camelCase` in TypeScript

### DB ↔ TypeScript Mapping
Always map `snake_case` DB columns to `camelCase` TypeScript properties in a
dedicated mapper function — never return raw DB row objects to components.

```typescript
// lib/db/mappers.ts
export function mapPhotoRow(row: PhotoRow): Photo {
  return {
    photoId: row.photo_id,
    reportId: row.report_id,
    fileName: row.file_name,
    // ...
  };
}
```

---

## 4. React Component Rules

### Component Structure
Every component file follows this order:

```typescript
// 1. Imports (external → internal → types)
import { Trash2 } from 'lucide-react'
import { PhotoCard } from '@/components/photos/PhotoCard'
import type { Photo } from '@/types'

// 2. Types / Props interface
interface PhotoGridProps {
  photos: Photo[]
  onRemove: (photoId: string) => void
}

// 3. Component
export function PhotoGrid({ photos, onRemove }: PhotoGridProps) {
  // a. State
  // b. Derived values
  // c. Handlers
  // d. Effects (if needed)
  // e. Return JSX
}
```

### Server vs Client Components
- Default to **Server Components** — no `'use client'` directive unless required
- Add `'use client'` only when the component uses: `useState`, `useEffect`,
  `useContext`, browser APIs, event handlers, or Zustand
- Never fetch data in a Client Component — pass data as props from a Server Component

### Props Rules
- All props must be explicitly typed — no implicit `any`
- Required props first, optional props last
- Destructure props in the function signature
- Avoid prop drilling more than 2 levels deep — use Context or Zustand

### JSX Rules
- No inline styles — use CSS custom properties and CSS Modules or Tailwind only
- No `style={{ ... }}` on components — exception: dynamic values that cannot be
  expressed with class names (e.g. dynamic widths for progress bars)
- All event handlers named `handle` + action: `handleUpload`, `handleTagChange`
- All boolean props that default to `false` use the shorthand: `<Button disabled />`

### Form Handling Pattern
Use React Hook Form with Zod resolver:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreateReportSchema } from '@/lib/validators/schemas'

export function CreateReportForm({ onSubmit }: CreateReportFormProps) {
  const form = useForm<CreateReportInput>({
    resolver: zodResolver(CreateReportSchema),
  })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Input {...form.register('title')} error={form.formState.errors.title?.message} />
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Create Report
      </Button>
    </form>
  )
}
```

---

## 5. CSS Rules

### Approach
Use **CSS Modules** for component styles. Global design tokens are defined in
`app/globals.css` as CSS custom properties (see `design-system.md` for the full
token reference).

```typescript
// Component
import styles from './PhotoCard.module.css'

export function PhotoCard() {
  return <div className={styles.card}>...</div>
}
```

### Rules
- Never use inline styles except for dynamic values (progress bar widths, etc.)
- Never use hardcoded pixel values — reference spacing tokens (`var(--space-4)`)
- Never use hardcoded hex colours — reference colour tokens (`var(--color-brand-primary)`)
- Never use `!important`
- Class names in CSS Modules: camelCase (`.photoCard`, `.uploadZone`)
- Media queries use the defined breakpoints only: 1280px (desktop), 768px (tablet)

### Zustand Store Pattern
```typescript
// store/uploadStore.ts
import { create } from 'zustand'
import type { Photo } from '@/types'

interface UploadState {
  photos: Photo[]
  addPhoto: (photo: Photo) => void
  updatePhoto: (photoId: string, updates: Partial<Photo>) => void
  removePhoto: (photoId: string) => void
  clearAll: () => void
}

export const useUploadStore = create<UploadState>((set) => ({
  photos: [],
  addPhoto: (photo) => set((state) => ({ photos: [...state.photos, photo] })),
  updatePhoto: (photoId, updates) =>
    set((state) => ({
      photos: state.photos.map((p) => (p.photoId === photoId ? { ...p, ...updates } : p)),
    })),
  removePhoto: (photoId) =>
    set((state) => ({ photos: state.photos.filter((p) => p.photoId !== photoId) })),
  clearAll: () => set({ photos: [] }),
}))
```

---

## 6. API Route Style

Every Route Handler follows this pattern:

```typescript
// app/api/reports/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db/client'

// Zod schema defined at top of file
const CreateReportSchema = z.object({
  clientId: z.string().uuid(),
  title: z.string().min(1).max(255),
  template: z.enum(['agriculture', 'construction', 'environmental']),
  surveyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export async function POST(req: NextRequest) {
  // 1. Auth check — always first
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    )
  }

  // 2. Parse + validate body
  const body = await req.json()
  const parsed = CreateReportSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
      { status: 400 }
    )
  }

  // 3. Business logic
  try {
    const report = await db.createReport({ ...parsed.data, userId: session.user.id })
    return NextResponse.json({ success: true, data: report }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/reports]', error)
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create report' } },
      { status: 500 }
    )
  }
}
```

---

## 7. Error Handling

### Client-Side
- All async operations wrapped in try/catch
- Errors surfaced via the toast notification system — never `console.error` only
- Loading and error states are always handled — no unhandled promise states in UI

### Server-Side
- All route handlers wrapped in try/catch
- Log errors with context: `console.error('[ROUTE_PATH]', error)`
- Never expose raw error messages or stack traces to the client
- Return structured error responses using error codes from architecture.md §8:
  - `VALIDATION_ERROR`, `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `RATE_LIMITED`, `INTERNAL_ERROR`

### Custom Errors
```typescript
// lib/errors.ts
export class VagueNoteError extends Error {
  constructor(public photoId: string, public question: string) {
    super('Field note is too vague to generate content')
    this.name = 'VagueNoteError'
  }
}

export class UploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UploadError'
  }
}

export class GenerationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'GenerationError'
  }
}
```

---

## 8. Imports

### Order (enforced by ESLint)
1. React and Next.js imports
2. Third-party library imports
3. Internal absolute imports (`@/components/...`, `@/lib/...`)
4. Relative imports (`./PhotoCard`, `../ui/Button`)
5. Type imports (`import type { ... }`)

### Alias
Use `@/` as the path alias for the project root.
```json
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

## 9. Comments & Documentation

- **No obvious comments** — don't comment what the code clearly says
- **Comment the why**, not the what: explain business rules, edge cases, AI behaviour
- All exported functions in `lib/` must have a JSDoc comment:

```typescript
/**
 * Generates caption, finding, and recommendation for a single photo.
 * Throws VagueNoteError if the field note is insufficient for generation.
 * Never called from client components — server-side only.
 */
export async function generatePhotoContent(...) { ... }
```

- TODOs must include context: `// TODO: Add retry logic after Claude API rate limit — see PRD Section 7.4`

---

## 10. Patterns to Follow

| Pattern | Description |
|---|---|
| **Container / Presentational** | Server Component fetches data, passes to Client Component for interaction |
| **Custom hooks for logic** | Extract reusable stateful logic into `/hooks` — keep components lean |
| **Zod for all validation** | One schema per API route or form — validate at the boundary |
| **Mapper functions for DB** | Always convert snake_case DB rows to camelCase TypeScript objects |
| **SSE for generation progress** | Use Server-Sent Events for streaming AI generation progress |
| **TanStack Query for client fetch** | Use for client-side data that needs revalidation |
| **React Hook Form for forms** | Use `react-hook-form` with Zod resolver for form validation |
| **Zustand for stores** | Create stores in `/store` with TypeScript, export hooks via `create()` |
| **useCallback for handlers** | Memoize callbacks passed as props to child components |
| **useMemo for derived** | Memoize expensive computations — array filters, sorts, aggregations |
| **Error Boundaries** | Wrap feature sections in ErrorBoundary component |
| **Loading Skeletons** | Use skeleton components matching the layout of loaded content |

## 11. Patterns to Avoid

| Anti-Pattern | Why |
|---|---|
| `useEffect` for data fetching | Use Server Components or TanStack Query instead |
| Prop drilling > 2 levels | Use Zustand store or React Context |
| `any` type | Defeats TypeScript — use `unknown` + type guard |
| Direct DB calls in components | All DB access goes through API routes or Server Components in `lib/` |
| Hardcoded colours or spacing | Use CSS custom property tokens only |
| Calling Claude API client-side | Security violation — server-side only |
| Skipping Zod validation | Every API input must be validated |

---

## 12. Testing Conventions

### Tools
- **Vitest** for unit tests
- **Playwright** for E2E tests
- **Testing Library** for component tests

### File Locations
| Test Type | Location | Naming |
|---|---|---|
| Unit | Same folder as source | `generate.test.ts` |
| Component | Same folder as source | `PhotoCard.test.tsx` |
| E2E | `/e2e/` | `upload-flow.spec.ts` |

### Rules
- Test files co-locate with source files
- Mock external calls (DB, S3, Claude API)
- Use data-testid for complex component queries
- Name tests descriptively: `should show error when field note is empty`

---

## 13. Git Commit Style

Follow Conventional Commits:

```
feat: add drag-and-drop upload zone component
fix: resolve duplicate photo detection false positive
chore: add Zod schema for photo tag endpoint
refactor: extract AI generation logic into lib/ai/generate.ts
docs: update architecture.md with SSE generation flow
```

Types: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `style`

---

*TerraLens — code-style.md v2.0 — April 2026*