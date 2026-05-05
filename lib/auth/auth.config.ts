import type { NextAuthConfig } from "next-auth";

// Routes accessible without authentication
const PUBLIC_ROUTES = ['/', '/login', '/register'];

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicRoute = PUBLIC_ROUTES.includes(nextUrl.pathname);

      if (isPublicRoute) {
        // Redirect logged-in users away from marketing/auth pages to the app
        if (isLoggedIn && nextUrl.pathname === '/') {
          return Response.redirect(new URL('/reports', nextUrl));
        }
        return true;
      }

      // All other routes require authentication
      if (!isLoggedIn) return false; // Redirects to signIn page
      return true;
    },
  },
  providers: [], // Add providers with empty arrays for edge compatibility
} satisfies NextAuthConfig;
