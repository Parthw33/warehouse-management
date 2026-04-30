import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Session reads cookies/headers via auth(); must not be statically optimized.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Get the current user's actual role from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Create response with cache headers
    const response = NextResponse.json({
      success: true,
      role: user.role,
      email: user.email,
    });

    // Add cache control headers
    // Public: can be cached by any cache (browser, CDN)
    // max-age: cache for 5 minutes (300 seconds)
    // stale-while-revalidate: serve stale content while revalidating for another 5 minutes
    response.headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=300');

    return response;
  } catch (error) {
    console.error('Error getting current user role:', error);
    return NextResponse.json({ error: 'Failed to get user role' }, { status: 500 });
  }
}
