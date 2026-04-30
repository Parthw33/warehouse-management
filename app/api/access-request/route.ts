import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Check if user already has an active request
    const existingRequest = await prisma.accessRequest.findFirst({
      where: {
        userId: session.user.id,
        status: 'pending',
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'You already have a pending access request' },
        { status: 400 }
      );
    }

    // Create new access request
    const accessRequest = await prisma.accessRequest.create({
      data: {
        userId: session.user.id || '',
        userEmail: session.user.email,
        userName: session.user.name || session.user.email,
        status: 'pending',
        message: 'User requesting dashboard access',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Access request submitted successfully',
      requestId: accessRequest.id,
    });
  } catch (error) {
    console.error('Error creating access request:', error);
    return NextResponse.json({ error: 'Failed to submit access request' }, { status: 500 });
  }
}

// Get all access requests (admin/superAdmin only)
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get all pending access requests
    const requests = await prisma.accessRequest.findMany({
      where: { status: 'pending' },
      orderBy: { requestedAt: 'desc' },
    });

    // Check if users already exist and get their current roles
    const enrichedRequests = await Promise.all(
      requests.map(async (request) => {
        const existingUser = await prisma.user.findUnique({
          where: { email: request.userEmail },
          select: { role: true },
        });

        return {
          ...request,
          isExistingUser: !!existingUser,
          currentRole: existingUser?.role || null,
        };
      })
    );

    return NextResponse.json({ success: true, requests: enrichedRequests });
  } catch (error) {
    console.error('Error fetching access requests:', error);
    return NextResponse.json({ error: 'Failed to fetch access requests' }, { status: 500 });
  }
}

// Approve or reject access request
export async function PUT(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, id: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { requestId, action, newRole } = body;

    if (!requestId || !action || !newRole) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get the access request
    const accessRequest = await prisma.accessRequest.findUnique({
      where: { id: requestId },
    });

    if (!accessRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (accessRequest.status !== 'pending') {
      return NextResponse.json({ error: 'Request already processed' }, { status: 400 });
    }

    if (action === 'approve') {
      // Update user role and mark request as approved
      await prisma.$transaction([
        prisma.user.update({
          where: { id: accessRequest.userId },
          data: { role: newRole },
        }),
        prisma.accessRequest.update({
          where: { id: requestId },
          data: {
            status: 'approved',
            resolvedAt: new Date(),
            resolvedBy: user.id,
          },
        }),
      ]);

      return NextResponse.json({
        success: true,
        message: 'Access request approved',
      });
    }

    if (action === 'reject') {
      await prisma.accessRequest.update({
        where: { id: requestId },
        data: {
          status: 'rejected',
          resolvedAt: new Date(),
          resolvedBy: user.id,
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Access request rejected',
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing access request:', error);
    return NextResponse.json({ error: 'Failed to process access request' }, { status: 500 });
  }
}
