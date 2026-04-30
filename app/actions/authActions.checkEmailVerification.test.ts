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

vi.mock('@/lib/prisma', () => ({ prisma }));

import { checkEmailVerification } from '@/app/actions/authActions';

describe('checkEmailVerification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns error when email is empty', async () => {
    const result = await checkEmailVerification('');
    expect(result).toEqual({ error: 'Email is required' });
  });

  it('returns error when user not found', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    const result = await checkEmailVerification('ghost@example.com');
    expect(result).toEqual({ error: 'User not found' });
  });

  it('returns true when isEmailVerified is set', async () => {
    prisma.user.findUnique.mockResolvedValue({
      isEmailVerified: true,
      emailVerified: null,
    });
    await expect(checkEmailVerification('A@B.COM')).resolves.toEqual({
      isEmailVerified: true,
    });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'a@b.com' },
      select: { isEmailVerified: true, emailVerified: true },
    });
  });

  it('returns true when emailVerified date exists', async () => {
    prisma.user.findUnique.mockResolvedValue({
      isEmailVerified: false,
      emailVerified: new Date(),
    });
    await expect(checkEmailVerification('u@x.com')).resolves.toEqual({
      isEmailVerified: true,
    });
  });
});
