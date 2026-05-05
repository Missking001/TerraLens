import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: DrizzleAdapter(db),
  providers: [
    Credentials({
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email as string;
        const [user] = await db.select().from(users).where(eq(users.email, email));

        if (!user) return null;

        const passwordsMatch = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!passwordsMatch) return null;

        return {
          id: user.userId,
          email: user.email,
          name: user.fullName,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        console.log('[DEBUG] JWT Callback - User ID:', user.id);
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) {
        console.log('[DEBUG] Session Callback - Token ID:', token.id);
        session.user.id = token.id as string;
      }
      return session;
    },
  },
});
