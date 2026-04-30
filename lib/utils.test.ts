import type React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  cn,
  isValidRole,
  getDefaultRole,
  hasDashboardAccess,
  hasAdminAccess,
  hasManagerAccess,
  formatRole,
  callServerAction,
  preventFormSubmissionToWrongRoute,
} from '@/lib/utils';

describe('cn', () => {
  it('merges class names and resolves tailwind conflicts', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('text-sm', false && 'hidden', 'font-bold')).toBe('text-sm font-bold');
  });
});

describe('role helpers', () => {
  it('isValidRole accepts only configured roles', () => {
    expect(isValidRole('admin')).toBe(true);
    expect(isValidRole('superAdmin')).toBe(true);
    expect(isValidRole('hacker')).toBe(false);
  });

  it('getDefaultRole returns viewer', () => {
    expect(getDefaultRole()).toBe('viewer');
  });

  it('hasDashboardAccess excludes viewer', () => {
    expect(hasDashboardAccess('user')).toBe(true);
    expect(hasDashboardAccess('manager')).toBe(true);
    expect(hasDashboardAccess('admin')).toBe(true);
    expect(hasDashboardAccess('superAdmin')).toBe(true);
    expect(hasDashboardAccess('viewer')).toBe(false);
  });

  it('hasAdminAccess is only admin and superAdmin', () => {
    expect(hasAdminAccess('admin')).toBe(true);
    expect(hasAdminAccess('superAdmin')).toBe(true);
    expect(hasAdminAccess('manager')).toBe(false);
  });

  it('hasManagerAccess includes manager tier', () => {
    expect(hasManagerAccess('manager')).toBe(true);
    expect(hasManagerAccess('user')).toBe(false);
  });

  it('formatRole maps known keys', () => {
    expect(formatRole('superAdmin')).toBe('Super Admin');
    expect(formatRole('unknown')).toBe('unknown');
  });
});

describe('preventFormSubmissionToWrongRoute', () => {
  it('prevents default when action is missing, #, or current path', () => {
    const makeEvent = (action: string | null) => {
      const form = document.createElement('form');
      if (action !== null) form.setAttribute('action', action);
      return {
        currentTarget: form,
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent<HTMLFormElement>;
    };

    const e1 = makeEvent(null);
    expect(preventFormSubmissionToWrongRoute(e1)).toBe(false);
    expect(e1.preventDefault).toHaveBeenCalled();

    const e2 = makeEvent('#');
    expect(preventFormSubmissionToWrongRoute(e2)).toBe(false);

    vi.stubGlobal('location', { pathname: '/settings' });
    const e3 = makeEvent('/settings');
    expect(preventFormSubmissionToWrongRoute(e3)).toBe(false);
    vi.unstubAllGlobals();
  });

  it('allows submission when action points elsewhere', () => {
    vi.stubGlobal('location', { pathname: '/here' });
    const form = document.createElement('form');
    form.setAttribute('action', '/there');
    const e = {
      currentTarget: form,
      preventDefault: vi.fn(),
    } as unknown as React.FormEvent<HTMLFormElement>;
    expect(preventFormSubmissionToWrongRoute(e)).toBe(true);
    expect(e.preventDefault).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe('callServerAction', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('returns result on first success', async () => {
    const action = vi.fn().mockResolvedValueOnce('ok');
    await expect(callServerAction(action, 3, 10)).resolves.toBe('ok');
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('retries on server-action hash mismatch then succeeds', async () => {
    const err = new Error('Failed to find Server Action');
    const action = vi.fn().mockRejectedValueOnce(err).mockResolvedValueOnce('recovered');
    const p = callServerAction(action, 3, 50);
    await vi.advanceTimersByTimeAsync(50);
    await expect(p).resolves.toBe('recovered');
    expect(action).toHaveBeenCalledTimes(2);
  });

  it('throws immediately on non-retryable errors', async () => {
    const action = vi.fn().mockRejectedValue(new Error('validation failed'));
    await expect(callServerAction(action)).rejects.toThrow('validation failed');
    expect(action).toHaveBeenCalledTimes(1);
  });
});
