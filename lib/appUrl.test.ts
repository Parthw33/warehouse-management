import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getServerAppBaseUrl } from '@/lib/appUrl';

describe('getServerAppBaseUrl', () => {
  const keys = ['NEXTAUTH_URL', 'AUTH_URL', 'VERCEL_URL', 'NEXT_PUBLIC_APP_URL'] as const;
  const snapshot: Partial<Record<(typeof keys)[number], string | undefined>> = {};

  beforeEach(() => {
    keys.forEach((k) => {
      snapshot[k] = process.env[k];
      delete process.env[k];
    });
  });

  afterEach(() => {
    keys.forEach((k) => {
      const v = snapshot[k];
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    });
  });

  it('prefers NEXTAUTH_URL and strips trailing slashes', () => {
    process.env.NEXTAUTH_URL = 'https://app.example.com///';
    expect(getServerAppBaseUrl()).toBe('https://app.example.com');
  });

  it('uses AUTH_URL when NEXTAUTH_URL is unset', () => {
    process.env.AUTH_URL = 'https://auth.example.com/';
    expect(getServerAppBaseUrl()).toBe('https://auth.example.com');
  });

  it('uses https://VERCEL_URL when higher-priority vars unset', () => {
    process.env.VERCEL_URL = 'my-app.vercel.app';
    expect(getServerAppBaseUrl()).toBe('https://my-app.vercel.app');
  });

  it('uses NEXT_PUBLIC_APP_URL when only that is set', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'http://127.0.0.1:3001/';
    expect(getServerAppBaseUrl()).toBe('http://127.0.0.1:3001');
  });

  it('defaults to localhost:3000', () => {
    expect(getServerAppBaseUrl()).toBe('http://localhost:3000');
  });

  it('ignores empty-string env values', () => {
    process.env.NEXTAUTH_URL = '   ';
    process.env.AUTH_URL = '';
    process.env.VERCEL_URL = 'preview.vercel.app';
    expect(getServerAppBaseUrl()).toBe('https://preview.vercel.app');
  });
});
