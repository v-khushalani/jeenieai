/** Origin-local sessions only; never forward credentials to an embedding page. */
export function browserAuthStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const storage = window.localStorage;
    storage.getItem('__jeenie_storage_probe__');
    return storage;
  } catch {
    // The auth library falls back to memory when storage is blocked.
    return undefined;
  }
}