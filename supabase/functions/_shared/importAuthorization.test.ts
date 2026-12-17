import { describe, expect, it, vi } from 'vitest';
import { authenticatedImportAdmin, signContinuation, verifyContinuation } from './importAuthorization';

const secret = 'unit-test-only-private-signing-key';
const body = { action: 'continue', jobId: 'job-1', datasetKey: 'sciq', maxRows: 5000, offset: 200, expires: Date.now() + 60_000 };

describe('private import continuation', () => {
  it('accepts the signed original job only', async () => {
    const signature = await signContinuation(body, secret);
    expect(await verifyContinuation(body, signature, secret)).toBe(true);
    for (const changed of [{ jobId: 'other' }, { datasetKey: 'math-qa' }, { offset: 400 }, { maxRows: 10000 }, { action: 'start' }]) {
      expect(await verifyContinuation({ ...body, ...changed }, signature, secret)).toBe(false);
    }
  });
  it('rejects expired, forged and missing-key continuations', async () => {
    const signature = await signContinuation(body, secret);
    expect(await verifyContinuation(body, signature, secret, body.expires + 1)).toBe(false);
    expect(await verifyContinuation(body, '0'.repeat(64), secret)).toBe(false);
    expect(await verifyContinuation(body, signature, '')).toBe(false);
  });
});

describe('interactive importer administrator authorization', () => {
  function client(role: string | null, invalid = false) {
    const query: any = { select: vi.fn(() => query), eq: vi.fn(() => query), in: vi.fn(async () => ({ data: role && ['admin', 'super_admin'].includes(role) ? [{ role }] : [], error: null })) };
    return { auth: { getUser: vi.fn(async () => ({ data: { user: invalid ? null : { id: 'verified-user' } }, error: invalid ? new Error('invalid') : null })) }, from: vi.fn(() => query) };
  }
  it('rejects anonymous and invalid callers', async () => {
    expect(await authenticatedImportAdmin(client(null), null)).toBeNull();
    expect(await authenticatedImportAdmin(client('admin', true), 'Bearer invalid')).toBeNull();
  });
  it('rejects students', async () => expect(await authenticatedImportAdmin(client('student'), 'Bearer student')).toBeNull());
  it('accepts verified administrators', async () => {
    for (const role of ['admin', 'super_admin']) expect(await authenticatedImportAdmin(client(role), 'Bearer verified')).toBe('verified-user');
  });
});