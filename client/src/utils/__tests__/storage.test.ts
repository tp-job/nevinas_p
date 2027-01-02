import { afterEach, expect, it, vi } from 'vitest';
import { readStorage, writeStorage } from '../storage';

afterEach(() => vi.restoreAllMocks());

it('round-trips a value', () => {
  writeStorage('k', 'v');
  expect(readStorage('k')).toBe('v');
});

it('survives a browser that blocks storage', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('denied', 'SecurityError');
  });
  expect(readStorage('k')).toBeNull();
  expect(() => writeStorage('k', 'v')).not.toThrow();
});
