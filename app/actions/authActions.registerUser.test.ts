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

const sendVerificationOTP = vi.hoisted(() =>
  vi.fn().mockResolvedValue({ success: true as const })
);

vi.mock('@/lib/prisma', () => ({ prisma }));
vi.mock('@/lib/email', () => ({
  sendVerificationOTP: (...args: unknown[]) => sendVerificationOTP(...args),
}));

import { registerUser } from '@/app/actions/authActions';

function buildForm(overrides: Partial<Record<string, string>> = {}) {
  const fd = new FormData();
  fd.append('firstName', overrides.firstName ?? 'Jane');
  fd.append('lastName', overrides.lastName ?? 'Doe');
  fd.append('email', overrides.email ?? 'newuser@example.com');
  fd.append('password', overrides.password ?? 'password123');
  return fd;
}

describe('registerUser (Prisma + email)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns error when fields are missing', async () => {
    const fd = new FormData();
    fd.append('email', 'only@example.com');
    const result = await registerUser(fd);
    expect(result).toEqual({ error: 'All fields are required' });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('returns error for invalid email', async () => {
    const fd = buildForm({ email: 'not-an-email' });
    const result = await registerUser(fd);
    expect(result).toEqual({ error: 'Invalid email format' });
  });

  it('returns error when password is too short', async () => {
    const fd = buildForm({ password: 'short' });
    const result = await registerUser(fd);
    expect(result).toEqual({ error: 'Password must be at least 8 characters long' });
  });

  it('returns error when email already exists', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'x' } as never);
    const result = await registerUser(buildForm());
    expect(result).toEqual({ error: 'User with this email already exists' });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('creates viewer user and sends OTP on success', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'new-id',
      name: 'Jane Doe',
      email: 'newuser@example.com',
      role: 'viewer',
    } as never);

    const result = await registerUser(buildForm());

    expect(prisma.user.create).toHaveBeenCalled();
    expect(sendVerificationOTP).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'newuser@example.com',
      })
    );
    expect(result).toMatchObject({
      success: true,
      user: {
        id: 'new-id',
        email: 'newuser@example.com',
        role: 'viewer',
      },
    });
  });
});
