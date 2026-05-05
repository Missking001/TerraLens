import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth/auth.config';

// Next.js 16: `middleware.ts` is deprecated — this file replaces it.
// The exported function must be named `proxy` or be a default export.
// See: node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md
export const proxy = NextAuth(authConfig).auth;

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
