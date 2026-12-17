/**
 * @param {'localStorage' | 'sessionStorage'} [kind]
 * @returns {Storage}
 */
export function getNativeBrowserStorage(kind = 'localStorage') {
  if (kind !== 'localStorage' && kind !== 'sessionStorage') {
    throw new TypeError('Expected localStorage or sessionStorage.');
  }
  if (!globalThis.window) throw new Error('Browser storage is unavailable during SSR.');
  return globalThis.window[kind];
}
