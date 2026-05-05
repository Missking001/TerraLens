---
trigger: always_on
---

# architecture.md — TerraLens System Architecture Rules

> Read this file before writing any structural code, creating folders,
> defining API routes, or making data flow decisions.

---
## 1. Application Type

TerraLens is a **Next.js App Router** application.
- All routing uses the `/app` directory — never the legacy `/pages` directory
- Server Components are the default — opt into Client Components only when needed
- API routes live in `/app/api/` using the Route Handler pattern

---
## 2. Folder Structure

```
terralens/
├── AGENTS.md
├── .env.example                   # Copy to .env and fill values
├── .agents/
│   └── rules/
│       ├── architecture.md
│       ├── code-style.md
│       ├── design-system.md
│       └── security.md
├── skills/
│   ├── component-builder/SKILL.md
│   ├── api-route-scaffolder/SKILL.md
│   └── db-migration-runner/SKILL.md
├── workflows/
│   ├── new-component.md
│   └── new-api-route.md
├── app/
│   ├── layout.tsx               # Root layout — nav, font loading, QueryProvider
│   ├── page.tsx                 # Dashboard — report list, new report CTA
│   ├── globals.css              # CSS custom properties (design tokens)
│   ├── providers.tsx           # QueryClient + Session providers
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── reports/
│   │   ├── new/page.tsx         # Step 1: client select + template
│   │   ├── [reportId]/
│   │   │   ├── upload/page.tsx  # Step 2: drag-and-drop photo upload
│   │   │   ├── tag/page.tsx     # Step 3: tagging + field notes
│   │   │   ├── generate/page.tsx # Step 4: AI generation progress
│   │   │   └── preview/page.tsx # Step 5: editable report preview + export
│   │   └── clients/
│   │       ├── page.tsx             # Client management list
│   │       └── [clientId]/page.tsx  # Client profile + report history
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── reports/
│       │   ├── route.ts                     # GET list (paginated), POST create
│       │   └── [reportId]/
│       │       ├── route.ts                 # GET, PATCH, DELETE
│       │       ├── generate/route.ts        # POST — trigger AI generation
│       │       ├── export/route.ts          # POST — trigger PDF export
│       │       └── versions/route.ts        # GET version history
│       ├── photos/
│       │   ├── route.ts                     # POST upload
│       │   └── [photoId]/route.ts           # PATCH tag/note, DELETE
│       └── clients/
│           ├── route.ts                     # GET list (paginated), POST create
│           └── [clientId]/route.ts           # GET, PATCH, DELETE
├── components/
│   ├── ui/                      # Primitive components (Button, Input, Modal, Toast)
│   ├── photos/                  # PhotoCard, PhotoGrid, UploadZone, TagChip
│   ├── report/                  # ReportPreview, ReportSection, PhotoSection
│   ├── clients/                # ClientCard, ClientList, ClientForm
│   └── layout/                  # Sidebar, TopNav, PageShell
├── lib/
│   ├── db/
│   │   ├── client.ts            # Drizzle ORM PostgreSQL connection
│   │   ├── schema.ts            # Drizzle table definitions
│   │   └── migrations/          # Drizzle migration files
│   ├── query-client.ts         # TanStack Query client singleton
│   ├── ai/
│   │   ├── generate.ts         # Claude API wrapper — server only
│   │   └── prompts/           # Prompt templates by template type
│   │       ├── agriculture.ts
│   │       ├── construction.ts
│   │       └── environmental.ts
│   ├── pdf/
│   │   └── export.ts           # HTML-to-PDF generation (html2pdf.js) — server only
│   ├── storage/
│   │   └── upload.ts          # S3 upload/presigned URL helpers
│   ├── auth/
│   │   └── config.ts          # NextAuth.js (Auth.js) configuration
│   └── validators/
│       └── schemas.ts          # Zod validation schemas
├── hooks/                      # Custom React hooks (useUpload, useGeneration)
├── store/                      # Zustand stores (uploadStore, reportStore)
├── types/
│   └── index.ts                # Shared TypeScript types and interfaces
├── middleware.ts               # Auth protection for all non-public routes
├── drizzle.config.ts          # Drizzle CLI configuration
└── .env.example               # Environment variables template
```
## 3. Data Flow Architecture

### Upload Flow
```
Client (UploadZone)
  → POST /api/photos (multipart/form-data)
  → Server validates type + size
  → Upload to S3, get file_url
  → INSERT into photos table (status: pending)
  → Return photo record to client
  → Client updates uploadStore
```

### AI Generation Flow
```
Client clicks "Generate Report"
  → POST /api/reports/[reportId]/generate
  → Server fetches all photos for report
  → For each photo (sequential):
      → Build prompt from field_note + category + template
      → Call Claude API (server-side only)
      → Parse response: caption, finding, recommendation
      → UPDATE photos SET caption, finding, recommendation, status='generated'
      → Stream progress back to client (SSE)
  → After all photos: generate survey_summary + closing_remarks
  → UPDATE reports SET status='generated', summary, closing_remarks
  → Return complete report to client
```

### PDF Export Flow
```
Client clicks "Export PDF"
  → POST /api/reports/[reportId]/export
  → Server fetches complete report + photos (ordered by sort_order)
  → Build HTML template from report data
  → Convert to PDF (html2pdf.js)
  → Upload PDF to S3
  → INSERT into report_versions (snapshot_json, pdf_url, version_number)
  → UPDATE reports SET status='exported', exported_at
  → Return presigned download URL to client
```
## 4. Database Schema

All tables use UUID primary keys. Use `gen_random_uuid()` as default.

```sql
-- Users
CREATE TABLE users (
  user_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          VARCHAR(255) UNIQUE NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  full_name      VARCHAR(255) NOT NULL,
  organisation   VARCHAR(255),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  last_login     TIMESTAMP
);

-- Clients
CREATE TABLE clients (
  client_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  client_name   VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Reports
CREATE TABLE reports (
  report_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id       UUID NOT NULL REFERENCES clients(client_id) ON DELETE RESTRICT,
  user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title           VARCHAR(255) NOT NULL,
  template        VARCHAR(50) NOT NULL CHECK (template IN ('agriculture','construction','environmental')),
  survey_date     DATE NOT NULL,
  status         VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','generated','exported')),
  version        INTEGER NOT NULL DEFAULT 1,
  summary         TEXT,
  closing_remarks TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  exported_at     TIMESTAMP
);

-- Photos
CREATE TABLE photos (
  photo_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id      UUID NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  file_name      VARCHAR(255) NOT NULL,
  file_size      INTEGER NOT NULL,
  file_url       VARCHAR(1024) NOT NULL,
  category      VARCHAR(50) CHECK (category IN ('crop_health','boundary_marker','erosion','infrastructure_damage')),
  field_note     VARCHAR(300),
  caption        TEXT,
  finding        TEXT,
  recommendation TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  status        VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','generated','flagged')),
  uploaded_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Report Versions
CREATE TABLE report_versions (
  version_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id      UUID NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json  JSONB NOT NULL,
  pdf_url        VARCHAR(1024),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_client_id ON reports(client_id);
CREATE INDEX idx_photos_report_id ON photos(report_id);
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_report_versions_report_id ON report_versions(report_id);
```

---
## 5. Environment & Configuration

### Required Environment Variables

Copy `.env.example` to `.env` and fill in values:

```bash
# Database (PostgreSQL)
DATABASE_URL=postgresql://user:password@localhost:5432/terralens

# Auth (NextAuth.js)
AUTH_SECRET=your-secret-here-min-32-chars
AUTH_URL=http://localhost:3000

# AI (Anthropic Claude)
ANTHROPIC_API_KEY=sk-ant-...

# Storage (AWS S3)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=terralens-uploads

# Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

### Logging Strategy

- Use **Pino** for structured JSON logging in Node.js
- Log levels: `fatal`, `error`, `warn`, `info`, `debug`, `trace`
- Always log: request ID, timestamp, operation name, user ID (when available)
- Never log: passwords, tokens, secrets, PII
- AI generation logs: include report ID, photo count, tokens consumed, duration

---
## 6. AI Integration Architecture

### Location
All Claude API calls live exclusively in `lib/ai/generate.ts`.
This file is **never imported by client components** — only by API route handlers.

### Prompt Structure
```typescript
// lib/ai/generate.ts

export async function generatePhotoContent(
  fieldNote: string,
  category: CategoryTag,
  template: ReportTemplate,
  reportContext: { clientName: string; surveyDate: string }
): Promise<{ caption: string; finding: string; recommendation: string }>

export async function generateReportSummary(
  findings: string[],
  template: ReportTemplate,
  reportContext: { clientName: string; surveyDate: string; photoCount: number }
): Promise<{ summary: string; closingRemarks: string }>
```

### Generation Rules
- All prompts include the report template to calibrate language register
- If Claude returns a response flagging insufficient information, throw a
  `VagueNoteError` — the API route catches this and sets `photo.status = 'flagged'`
- Wrap every Claude call in try/catch with retry logic (max 2 retries, 1s backoff)
- Log generation errors server-side — never expose raw AI errors to the client

### Version Management
Report versions are immutable snapshots. To restore a previous version:

```typescript
// POST /api/versions/restore
{
  reportId: UUID,
  versionNumber: number,
  restoreAsNew: boolean // if true, creates v2/v3; if false, reverts current
}
```

When `restoreAsNew = true`:
1. Fetch the snapshot from `report_versions`
2. Create new records (reports, photos) from snapshot
3. Increment version number
4. Set status back to 'draft'

### Rate Limiting
Rate limiting is implemented per-user at the API route level using Upstash Redis:

```typescript
// lib/ratelimit.ts
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export const generationRateLimit = new Ratelimit({
  redis,
  limiter: "fixed-window",
  limit: 10,
  window: "1 m",
})
```

```typescript
// In API route: /app/api/reports/[reportId]/generate/route.ts
import { generationRateLimit } from "@/lib/ratelimit"

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) return error(401, "UNAUTHORIZED")
  
  const { success } = await generationRateLimit.limit(session.user.email)
  if (!success) return error(429, "RATE_LIMITED", "10 requests per minute exceeded")
  
  // ... handler logic
}
```

---
## 7. State Management

### Server State
- Use `fetch` + React Server Components for initial data loading
- Use **TanStack Query** (React Query) for client-side data that needs revalidation

#### Optimistic Updates
Use TanStack Query's `onMutate` for optimistic updates on write operations:

```typescript
useMutation({
  mutationFn: (data) => updateReport(reportId, data),
  onMutate: async (newData) => {
    await queryClient.cancelQueries({ queryKey: ["reports", reportId] })
    const previous = queryClient.getQueryData(["reports", reportId])
    queryClient.setQueryData(["reports", reportId], { ...previous, ...newData })
    return { previous }
  },
  onError: (err, newData, context) => {
    queryClient.setQueryData(["reports", reportId], context?.previous)
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["reports", reportId] })
  },
})
```

### Client / Session State
Use **Zustand** for two stores:

```typescript
// store/uploadStore.ts — active upload session
{
  photos: Photo[]
  addPhoto: (photo: Photo) => void
  updatePhoto: (photoId: string, updates: Partial<Photo>) => void
  removePhoto: (photoId: string) => void
  clearAll: () => void
}

// store/reportStore.ts — active report being built
{
  report: Report | null
  sections: ReportSection[]
  reorderSections: (from: number, to: number) => void
  updateSection: (photoId: string, field: string, value: string) => void
  setReport: (report: Report) => void
}
```

---
## 8. API Conventions

### Response Format
All API responses use a consistent envelope:

```typescript
// Success
{
  "success": true,
  "data": T,
  "meta": { page?: number; limit?: number; total?: number }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED" | "RATE_LIMITED" | "INTERNAL_ERROR",
    "message": string,
    "details": Record<string, string> | null
  }
}
```

### Pagination
List endpoints support cursor-based pagination using `created_at` as the cursor:

```typescript
GET /api/reports?cursor=<uuid>&limit=20

// Implementation uses WHERE clause:
// SELECT * FROM reports WHERE user_id = ? AND created_at < cursor ORDER BY created_at DESC LIMIT 21
// If 21 rows returned, drop last and set hasMore = true

Response:
{
  "success": true,
  "data": Report[],
  "meta": { nextCursor: string | null, hasMore: boolean }
}
```

### Error Handling
- Use Zod to validate all request inputs
- Return 400 Bad Request with validation errors
- Return 401 Unauthorized for missing/invalid auth
- Return 403 Forbidden for insufficient permissions
- Return 404 Not Found for missing resources
- Return 429 Too Many Requests for rate limits
- Return 500 Internal Server Error for unexpected failures (log internally, don't expose details)

---
## 9. Generation Progress (Streaming)

Use **Server-Sent Events (SSE)** for streaming AI generation progress to the client.

```typescript
// /app/api/reports/[reportId]/generate/route.ts
// Returns a ReadableStream with SSE events:

// { event: 'photo_start', data: { photoId, index, total } }
// { event: 'photo_done',  data: { photoId, caption, finding, recommendation } }
// { event: 'photo_flagged', data: { photoId, question } }
// { event: 'summary_done', data: { summary, closingRemarks } }
// { event: 'complete',    data: { reportId } }
// { event: 'error',       data: { message } }
```

---
## 10. File Upload Architecture

```typescript
// lib/storage/upload.ts

// 1. Validate file type and size server-side (never trust client)
// 2. Generate a unique S3 key: `reports/{reportId}/photos/{photoId}/{filename}`
// 3. Upload to S3 bucket (private — no public access)
// 4. Return the S3 key (not a public URL)
// 5. Generate presigned URLs on demand for display — expire in 1 hour
// 6. Never store presigned URLs in the database — only the S3 key
```

### Supported File Types
- Images: JPEG, PNG, WebP, HEIC
- Max file size: 10MB per file
- Max files per report: 50

---
## 11. Authentication

### Provider
Use **NextAuth.js v5** (Auth.js) with the following configuration:

```typescript
// lib/auth/config.ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/lib/db"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    Credentials({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(credentials) { ... }
    })
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" }
})
```

### Middleware
Protect all non-public routes (including API) via `middleware.ts`:

```typescript
// middleware.ts
import NextAuth from "next-auth"
import { config } from "./lib/auth/config"

export default NextAuth(config)

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"]
}
```

### API Route Auth
Every API route handler must verify the session before processing:

```typescript
// Example: /app/api/reports/route.ts
import { auth } from "@/lib/auth/config"

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ success: false, error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 })
  }
  // ... handler logic
}
```

---
## 12. What the Agent Must Never Do

- Never create a `/pages` directory — App Router only
- Never call the Claude API from a client component or hook
- Never store S3 presigned URLs in the database
- Never expose `user_id` as a URL parameter — derive from session
- Never skip Zod validation on API route inputs
- Never use `any` as a TypeScript type
- Never create a new colour, spacing value, or font outside the design system
- Never add a feature not in the PRD without explicit instruction
- Never log sensitive data (passwords, tokens, PII)
- Never skip pagination on list endpoints