---
trigger: always_on
---

# security.md — TerraLens Security Rules

> Read this before writing any authentication logic, API route, file handling,
> database query, or AI integration code. These rules are non-negotiable.
> Security is not optional — it is a first-class requirement in TerraLens.

---

## 1. Authentication

### Session Management
- Auth is handled exclusively via **NextAuth.js v5** with JWT strategy
- Session tokens expire after **24 hours** — implement token expiry, not inactivity tracking
- Refresh tokens must be rotated on every use
- All protected routes are covered by `middleware.ts` — no route is accidentally public
- Never implement custom session logic — use NextAuth primitives only

### Middleware (Route Protection)
```typescript
// middleware.ts — protects all routes except auth, public assets
import NextAuth from 'next-auth'
import { config } from '@/lib/auth/config'

export default NextAuth(config)

export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}
```

> **Note:** API routes (`/api/`) are protected via explicit session checks in each handler, not middleware. This allows for granular rate limiting and proper error responses.

### Session in API Routes
Every API route handler must validate the session as its **first operation**:

```typescript
const session = await auth()
if (!session?.user) {
  return NextResponse.json(
    { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
    { status: 401 }
  )
}
```

Never skip this check. Never trust any other form of identity in API routes.

---

## 2. Authorisation

### Resource Ownership
Every resource (report, photo, client) is owned by a `user_id`.
Before returning or modifying any resource, verify ownership:

```typescript
// Always verify the resource belongs to the authenticated user
const report = await db.getReport(reportId)
if (!report || report.userId !== session.user.id) {
  return NextResponse.json(
    { success: false, error: { code: 'NOT_FOUND', message: 'Report not found' } },
    { status: 404 }
  )
}
```

### Rules
- **Never trust `user_id` from the request body or URL** — always derive from session
- A `404` response is preferred over `FORBIDDEN` when the resource does not belong to
  the user — this avoids leaking that the resource exists
- Data must be scoped per operator account — no cross-account data access in any query
- Multi-operator team access is **out of scope for v1** — do not build shared access

---

## 3. Password Security

- Passwords are hashed with **bcrypt**, minimum cost factor of **12**
- Plaintext passwords are **never** stored, logged, or returned in any response
- Password fields are **never** included in API responses — strip before returning user objects
- Minimum password requirements: 8 characters, enforced at both client and server via Zod

```typescript
// lib/auth/password.ts
import bcrypt from 'bcryptjs'

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

// lib/auth/sanitise.ts
export function sanitiseUserForResponse(user: User): Omit<User, 'passwordHash'> {
  const { passwordHash, ...safe } = user
  return safe
}
```
---

## 4. Input Validation & Sanitisation

### Validation
- **All API route inputs are validated with Zod** before any processing
- Validate on both client (UX feedback) and server (security enforcement)
- Server-side validation is the source of truth — client-side is convenience only
- Return field-level error messages on validation failure (`400` status)

### Sanitisation
- All user-provided text is sanitised before database storage to prevent XSS
- Use `isomorphic-dompurify` for any content that will be rendered as HTML
- Use parameterised queries for **all** database operations — never string-concatenate SQL

```typescript
// CORRECT — parameterised query
const report = await db.query(
  'SELECT * FROM reports WHERE report_id = $1 AND user_id = $2',
  [reportId, session.user.id]
)

// NEVER DO THIS — SQL injection risk
const report = await db.query(
  `SELECT * FROM reports WHERE report_id = '${reportId}'`
)
```

### File Upload Validation
File validation must occur on **both client and server**. Server validation is mandatory:

```typescript
// lib/storage/validation.ts
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.heic']
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

// Magic bytes for file type validation
const MAGIC_BYTES: Record<string, number[]> = {
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/png': [0x89, 0x50, 0x4E, 0x47],
  'image/webp': [0x52, 0x49, 0x46, 0x46],
}

export function validateFile(file: Buffer, filename: string): { valid: boolean; error?: string } {
  const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'))
  
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: 'Invalid file extension' }
  }
  
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type' }
  }
  
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size must not exceed 10MB' }
  }
  
  // Validate magic bytes
  const header = Array.from(file.slice(0, 4))
  const isValidMagic = Object.values(MAGIC_BYTES).some(magic => 
    magic.every((byte, i) => header[i] === byte)
  )
  if (!isValidMagic) {
    return { valid: false, error: 'File content does not match extension' }
  }
  
  return { valid: true }
}
```

---

## 5. API Key Security

### Claude API Key
- Stored in `.env` as `ANTHROPIC_API_KEY` — **never committed to version control**
- Accessed only in `lib/ai/generate.ts` — never imported anywhere else
- Never passed to or referenced in any client component, hook, or store
- Never logged, even partially

### S3 / Storage Credentials
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET`
  stored in `.env` only
- Never exposed to the client bundle
- Use IAM policies with minimum required permissions (PutObject, GetObject on the
  specific bucket only)

### Environment Variable Rules
```bash
# .env — never commit this file
NEXTAUTH_SECRET=<random 32+ char string>
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://...sslmode=require
ANTHROPIC_API_KEY=sk-ant-...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=terralens-uploads
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

```bash
# .env.example — commit this file (no real values)
# Same keys as above, leave values empty
```

Add `.env` to `.gitignore` immediately on project creation.

---

## 6. File & Storage Security

### S3 Bucket Configuration
- The S3 bucket must be **private** — no public access policy
- Block all public access settings must be enabled at the bucket level
- Objects are never given public-read ACLs

### File Access Pattern
- Files are accessed via **presigned URLs only** — generated on demand, never stored
- Presigned URL expiry: **1 hour** for photo display, **15 minutes** for PDF download
- Presigned URLs are generated server-side and returned to the client — never generated client-side

```typescript
// lib/storage/url.ts
export async function getPresignedUrl(s3Key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({ 
    Bucket: process.env.AWS_S3_BUCKET!, 
    Key: s3Key 
  })
  return getSignedUrl(s3Client, command, { expiresIn })
}
```

### S3 Key Structure
```
reports/{reportId}/photos/{photoId}/{sanitised-filename}
reports/{reportId}/exports/{version}/report-v{n}.pdf
```

- Filenames are sanitised before use as S3 keys — strip special characters, spaces
- Never use user-provided filenames directly as S3 keys

```typescript
// lib/storage/sanitise.ts
export function sanitiseFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .slice(0, 255)
}
```

---

## 7. Data Privacy

### Client Data
- All uploaded photos and report content are treated as **confidential client data**
- Photos are not used for AI model training or any purpose beyond report generation
- No report data is shared with or accessible to any other operator account
- A privacy notice is shown to operators on first use

### Data Retention
- Deleted client profiles: reports are **archived**, not permanently deleted in v1
- Operators can request full data export (GDPR compliance)
- Operators can request account deletion — all associated data is removed

### AI Data Handling
- Field notes and photos sent to the Claude API are used solely for generation
- Do not log field note content or photo URLs in application logs
- Do not cache AI responses in any persistent store except the database fields they populate

---

## 8. Transport Security

- **HTTPS only in production** — no HTTP connections permitted
- Set the following HTTP security headers in `next.config.ts`:

```typescript
// next.config.ts
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

module.exports = {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}
```

- Set `Content-Security-Policy` to restrict script and resource origins
- `SameSite=Strict` on all cookies set by NextAuth

### CORS
For any third-party integrations requiring cross-origin access:

```typescript
// next.config.ts
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: 'https://terralens.app' },
        { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PATCH, DELETE, OPTIONS' },
        { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        { key: 'Access-Control-Max-Age', value: '86400' },
      ],
    },
  ]
}
```

> **Default deny:** Do not add any `Access-Control-Allow-Origin` headers unless explicitly required for a third-party integration.

---

## 9. Rate Limiting

Apply rate limiting to all AI generation and file upload endpoints:

| Endpoint | Limit | Window |
|---|---|---|
| `POST /api/reports/[id]/generate` | 10 requests | per hour per user |
| `POST /api/photos` | 60 requests | per hour per user |
| `POST /api/auth/login` | 10 requests | per 15 minutes per IP |
| `POST /api/reports/[id]/export` | 20 requests | per hour per user |

Use **Upstash Redis** with `@upstash/ratelimit` for production rate limiting.
Use in-memory `Map` for development. Return `429 Too Many Requests` with a
`Retry-After` header when the limit is exceeded.

```typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1h'),
})

export async function checkRateLimit(key: string) {
  const { success } = await ratelimit.limit(key)
  if (!success) {
    return new NextResponse(null, {
      status: 429,
      headers: { 'Retry-After': '3600' },
    })
  }
}
```
## 10. Database Security

- Use **Row Level Security (RLS)** in PostgreSQL where applicable
- All DB queries use parameterised statements — never raw string interpolation
- The database user used by the application has **minimum required permissions**:
  SELECT, INSERT, UPDATE, DELETE on application tables only — no DDL permissions
- DDL (CREATE TABLE, ALTER TABLE) is run by a separate migration user only
- `DATABASE_URL` connection string uses SSL: `?sslmode=require`
- Never log full SQL queries in production — log only the operation name and duration

---

## 11. Compliance Requirements

### GDPR (EU)
- Operators must be able to **export all their data** on request
- Operators must be able to **delete their account** and all associated data on request
- A clear **privacy notice** is shown on first use and accessible from settings
- Data processing purposes are documented and limited to stated purposes only

### NDPA (Nigeria)
- Compliance with Nigeria Data Protection Act for operators based in Nigeria
- Data is processed only for the stated purpose (survey report generation)
- User consent is obtained at registration

### Industry Disclaimer (Mandatory)
Every generated PDF report must include this disclaimer — it is a legal protection:

> *"This report was generated with AI assistance via TerraLens. Content does not
> constitute legal, regulatory, or insurance certification."*

This disclaimer must be:
- Present on every exported PDF — it cannot be removed by the operator
- Rendered in the PDF footer or on the final page
- Not editable by the operator in the report preview

---

## 12. Security Checklist (Before Shipping Any Feature)

Before marking any feature as complete, verify all of the following:

- [ ] Session validated at the top of every API route handler
- [ ] Resource ownership verified before read or write
- [ ] All inputs validated with Zod schema
- [ ] No API keys or secrets in client-side code
- [ ] No raw SQL string concatenation — parameterised queries only
- [ ] File type validated by magic bytes server-side, not just Content-Type header
- [ ] S3 files accessed via presigned URLs only — no public object URLs
- [ ] Error responses do not expose stack traces or internal details
- [ ] Rate limiting applied to AI generation and upload endpoints
- [ ] Privacy disclaimer present on all PDF exports

---