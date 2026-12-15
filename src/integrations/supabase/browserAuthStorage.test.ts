import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserAuthStorage } from './browserAuthStorage';

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe('standalone auth storage', () => {
  it('persists and removes the session on this browser origin', () => {
    const storage = browserAuthStorage();
    storage.setItem('session', 'test-session');
    expect(browserAuthStorage().getItem('session')).toBe('test-session');
    storage.removeItem('session');
    expect(storage.getItem('session')).toBeNull();
  });
  it('never forwards session credentials to a parent window', () => {
    const post = vi.spyOn(window.parent, 'postMessage');
    browserAuthStorage().setItem('session', 'test-session');
    expect(post).not.toHaveBeenCalled();
  });
  it('falls back to memory when browser storage is blocked', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('blocked'); });
    expect(browserAuthStorage()).toBeUndefined();
  });
});