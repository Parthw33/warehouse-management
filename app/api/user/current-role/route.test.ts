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

import { GET } from '@/app/api/user/current-role/route';

describe('GET /api/user/current-role', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when there is no session', async () => {
    auth.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe('Not authenticated');
  });

  it('returns 401 when session has no email', async () => {
    auth.mockResolvedValue({ user: {} });
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it('returns 404 when user record is missing', async () => {
    auth.mockResolvedValue({ user: { email: 'orphan@example.com' } });
    prisma.user.findUnique.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(404);
  });

  it('returns 200 with role and sets cache headers', async () => {
    auth.mockResolvedValue({ user: { email: 'admin@example.com' } });
    prisma.user.findUnique.mockResolvedValue({
      role: 'admin',
      email: 'admin@example.com',
    });

    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      success: true,
      role: 'admin',
      email: 'admin@example.com',
    });
    expect(res.headers.get('Cache-Control')).toContain('max-age=300');
  });
});
