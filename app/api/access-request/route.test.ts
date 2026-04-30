import { describe, it, expect, vi, beforeEach } from 'vitest';

const auth = vi.hoisted(() => vi.fn());
const prisma = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  accessRequest: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  $transaction: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/prisma', () => ({ prisma }));

import { GET, POST, PUT } from '@/app/api/access-request/route';

describe('POST /api/access-request', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when unauthenticated', async () => {
    auth.mockResolvedValue(null);
    const res = await POST();
    expect(res.status).toBe(401);
  });

  it('returns 400 when a pending request already exists', async () => {
    auth.mockResolvedValue({
      user: { id: 'u1', email: 'req@example.com', name: 'R' },
    });
    prisma.accessRequest.findFirst.mockResolvedValue({ id: 'pending-1' } as never);
    const res = await POST();
    expect(res.status).toBe(400);
  });

  it('returns success payload on create', async () => {
    auth.mockResolvedValue({
      user: { id: 'u1', email: 'req@example.com', name: 'R' },
    });
    prisma.accessRequest.findFirst.mockResolvedValue(null);
    prisma.accessRequest.create.mockResolvedValue({ id: 'ar-new' } as never);

    const res = await POST();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.requestId).toBe('ar-new');
  });
});

describe('GET /api/access-request', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when unauthenticated', async () => {
    auth.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it('returns 403 for non-admin roles', async () => {
    auth.mockResolvedValue({ user: { email: 'viewer@example.com' } });
    prisma.user.findUnique.mockResolvedValue({ role: 'viewer' });
    const res = await GET();
    expect(res.status).toBe(403);
  });

  it('returns enriched requests for admin', async () => {
    auth.mockResolvedValue({ user: { email: 'admin@example.com' } });
    prisma.user.findUnique.mockImplementation((args: { where: { email: string } }) => {
      const email = args.where.email;
      if (email === 'admin@example.com') {
        return Promise.resolve({ role: 'admin' });
      }
      if (email === 'applicant@example.com') {
        return Promise.resolve({ role: 'viewer' });
      }
      return Promise.resolve(null);
    });

    prisma.accessRequest.findMany.mockResolvedValue([
      {
        id: 'r1',
        userEmail: 'applicant@example.com',
        userName: 'Applicant',
        status: 'pending',
        userId: 'u9',
        message: 'x',
        requestedAt: new Date(),
      } as never,
    ]);

    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.requests).toHaveLength(1);
    expect(body.requests[0]).toMatchObject({
      userEmail: 'applicant@example.com',
      isExistingUser: true,
      currentRole: 'viewer',
    });
  });
});

describe('PUT /api/access-request', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 400 when body fields are missing', async () => {
    auth.mockResolvedValue({ user: { email: 'admin@example.com' } });
    prisma.user.findUnique.mockResolvedValue({ role: 'admin', id: 'admin-id' });

    const res = await PUT(
      new Request('http://localhost/api/access-request', {
        method: 'PUT',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      })
    );

    expect(res.status).toBe(400);
  });
});
