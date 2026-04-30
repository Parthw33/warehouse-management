import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, name, image, preferredLanguage } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        preferredLanguage: preferredLanguage || undefined,
      },
      create: {
        email,
        name: name || '',
        image: image || '',
        role: 'viewer', // Default role for new users
        preferredLanguage: preferredLanguage || 'en',
      },
      select: {
        id: true,
        role: true,
        preferredLanguage: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error in user management:', error);
    return NextResponse.json({ error: 'Failed to manage user' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}