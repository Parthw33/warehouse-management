import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { preferredLanguage } = await request.json();
  if (!preferredLanguage) {
    return NextResponse.json({ error: 'No language provided' }, { status: 400 });
  }

  // Update the user's preferredLanguage in the database
  await prisma.user.update({
    where: { id: session.user.id },
    data: { preferredLanguage },
  });

  // Return the new language so the client can trigger a session update
  return NextResponse.json({ preferredLanguage });
} 