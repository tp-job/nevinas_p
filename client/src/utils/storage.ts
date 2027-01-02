/**
 * localStorage that cannot crash the app.
 *
 * A browser that blocks site data throws on the property access itself. These
 * values are read before the first render, so that throw meant a blank page.
 */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Blocked or full: the setting lasts for this visit only.
  }
}
