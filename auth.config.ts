import type { NextAuthConfig } from 'next-auth';
import { getServerAppBaseUrl } from '@/lib/appUrl';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role?: string | null;
      image?: string | null;
      isEmailVerified?: boolean | null;
      preferredLanguage?: string | null;
    };
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    image?: string | null;
    isEmailVerified?: boolean | null;
    preferredLanguage?: string | null;
  }
}

export const authConfig = {
  session: {
    strategy: 'jwt',
    maxAge: 1 * 24 * 60 * 60,
  },

  secret: process.env.AUTH_SECRET,

  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (trigger === 'signIn' && user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.preferredLanguage = user.preferredLanguage || 'en';

        if (account?.provider === 'google') {
          token.isEmailVerified = true;

          try {
            const response = await fetch(`${getServerAppBaseUrl()}/api/user/manage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: user.email,
                name: user.name,
                image: user.image,
                isEmailVerified: true,
              }),
            });

            if (!response.ok) throw new Error('Failed to manage user');

            const dbUser = await response.json();
            token.id = dbUser.id;
            token.role = dbUser.role && dbUser.role !== 'default' ? dbUser.role : 'viewer';

            const userDetailsRes = await fetch(`${getServerAppBaseUrl()}/api/user/language`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: user.email }),
            });

            if (userDetailsRes.ok) {
              const userDetails = await userDetailsRes.json();
              token.preferredLanguage = userDetails.language || 'en';
            } else {
              token.preferredLanguage = dbUser.language || 'en';
            }
          } catch (error) {
            console.error('Error fetching/creating user in database:', error);
            token.role = 'viewer';
            token.preferredLanguage = 'en';
          }
        } else if (account?.provider === 'credentials') {
          token.isEmailVerified = user.isEmailVerified || false;
          token.role = user.role || 'viewer';
        }
      }

      if (session?.preferredLanguage) {
        token.preferredLanguage = session.preferredLanguage;
      }

      if (!trigger && !user) {
        return token;
      }

      return token;
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.role = (token.role as string) || 'viewer';
        session.user.isEmailVerified = token.isEmailVerified as boolean;
        session.user.preferredLanguage = token.preferredLanguage as string;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url === baseUrl || url === `${baseUrl}/auth`) {
        return `${baseUrl}/`;
      }
      return url.startsWith(baseUrl) ? url : `${baseUrl}/`;
    },
  },

  providers: [],

  pages: {
    signIn: '/auth',
    error: '/',
  },

  trustHost: true,
  debug: process.env.NODE_ENV === 'development',
} satisfies NextAuthConfig;
