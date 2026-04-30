/**
 * Canonical base URL for this app on the server (NextAuth callbacks, internal fetch, etc.).
 *
 * Set explicitly per environment:
 * - Local: NEXTAUTH_URL=http://localhost:3000
 * - Vercel Production: NEXTAUTH_URL=https://your-deployment.vercel.app
 *
 * If NEXTAUTH_URL is unset on Vercel, VERCEL_URL is used with https (preview/prod).
 */
export function getServerAppBaseUrl(): string {
  const trim = (u: string) => u.replace(/\/+$/, '');

  if (process.env.NEXTAUTH_URL?.trim()) {
    return trim(process.env.NEXTAUTH_URL);
  }
  if (process.env.AUTH_URL?.trim()) {
    return trim(process.env.AUTH_URL);
  }
  if (process.env.VERCEL_URL?.trim()) {
    return trim(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.NEXT_PUBLIC_APP_URL?.trim()) {
    return trim(process.env.NEXT_PUBLIC_APP_URL);
  }
  return 'http://localhost:3000';
}
