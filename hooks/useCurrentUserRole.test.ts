import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useSession } from 'next-auth/react';
import { useCurrentUserRole, clearRoleCache } from '@/hooks/useCurrentUserRole';

vi.mock('next-auth/react', () => ({
  useSession: vi.fn(),
}));

const mockedUseSession = vi.mocked(useSession);

describe('useCurrentUserRole', () => {
  beforeEach(() => {
    clearRoleCache();
    mockedUseSession.mockReturnValue({
      data: {
        user: { email: 'ops@example.com', role: 'admin' },
      },
      status: 'authenticated',
      update: vi.fn(),
    } as ReturnType<typeof useSession>);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads role from API when session email is present', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, role: 'superAdmin' }),
    } as Response);

    const { result } = renderHook(() => useCurrentUserRole());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.currentUserRole).toBe('superAdmin');
    expect(result.current.error).toBeNull();
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/user/current-role',
      expect.objectContaining({
        headers: expect.any(Object),
      })
    );
  });

  it('falls back to session role when API is not ok', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    } as Response);

    const { result } = renderHook(() => useCurrentUserRole());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.currentUserRole).toBe('admin');
  });

  it('sets null when unauthenticated', async () => {
    mockedUseSession.mockReturnValue({
      data: null,
      status: 'unauthenticated',
      update: vi.fn(),
    } as ReturnType<typeof useSession>);

    const { result } = renderHook(() => useCurrentUserRole());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.currentUserRole).toBeNull();
  });
});
