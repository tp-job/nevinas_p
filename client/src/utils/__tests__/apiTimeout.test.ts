import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blogsApi, DEFAULT_TIMEOUT_MS } from '../api';

/** A fetch that answers after `ms`, and rejects on abort like the real one. */
const respondAfter = (ms: number) =>
  vi.fn(
    (_url: string, init: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        setTimeout(
          () => resolve(new Response(JSON.stringify({ success: true, data: [] }))),
          ms,
        );
        init.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        );
      }),
  );

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('default request timeout', () => {
  it('outlasts the 22.7 s cold start measured on the deployed API', async () => {
    vi.stubGlobal('fetch', respondAfter(22_700));
    const result = expect(blogsApi.getAll()).resolves.toEqual([]);
    await vi.advanceTimersByTimeAsync(22_700);
    await result;
  });

  it('still gives up on a request that never answers', async () => {
    vi.stubGlobal('fetch', respondAfter(10 * 60_000));
    const result = expect(blogsApi.getAll()).rejects.toMatchObject({ isTimeout: true });
    await vi.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS);
    await result;
  });
});
