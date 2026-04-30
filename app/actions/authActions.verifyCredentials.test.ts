import { describe, it, expect, vi, beforeEach } from 'vitest';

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

const bcryptCompare = vi.hoisted(() => vi.fn());

vi.mock('@/lib/prisma', () => ({ prisma }));
vi.mock('bcryptjs', () => ({
  __esModule: true,
  default: {
    compare: bcryptCompare,
    hash: vi.fn().mockResolvedValue('hashed'),
  },
}));

import { verifyCredentials } from '@/app/actions/authActions';

describe('verifyCredentials (Prisma + bcrypt)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null when email is missing', async () => {
    await expect(verifyCredentials({ email: '', password: 'x' })).resolves.toBeNull();
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('returns null when password is missing', async () => {
    await expect(verifyCredentials({ email: 'a@b.com', password: '' })).resolves.toBeNull();
  });

  it('returns null when user is not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(
      verifyCredentials({ email: 'missing@example.com', password: 'secret' })
    ).resolves.toBeNull();
  });

  it('returns null when user has no password field', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      name: 'OAuth',
      email: 'o@example.com',
      role: 'user',
      image: null,
      password: null,
      isEmailVerified: true,
      preferredLanguage: 'en',
    });
    await expect(
      verifyCredentials({ email: 'o@example.com', password: 'any' })
    ).resolves.toBeNull();
  });

  it('returns null when bcrypt compare fails', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      name: 'T',
      email: 't@example.com',
      role: 'user',
      image: null,
      password: 'hashed',
      isEmailVerified: true,
      preferredLanguage: 'en',
    });
    bcryptCompare.mockResolvedValue(false);
    await expect(
      verifyCredentials({ email: 't@example.com', password: 'wrong' })
    ).resolves.toBeNull();
  });

  it('returns safe user object when credentials are valid', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      name: 'Test User',
      email: 'ok@example.com',
      role: 'manager',
      image: null,
      password: 'hashed',
      isEmailVerified: true,
      preferredLanguage: 'hi',
    });
    bcryptCompare.mockResolvedValue(true);

    const result = await verifyCredentials({
      email: 'OK@Example.com',
      password: 'correcthorse',
    });

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'ok@example.com' },
      select: expect.any(Object),
    });
    expect(result).toEqual({
      id: 'user-1',
      name: 'Test User',
      email: 'ok@example.com',
      role: 'manager',
      image: null,
      isEmailVerified: true,
      preferredLanguage: 'hi',
    });
    expect(result).not.toHaveProperty('password');
  });
});
