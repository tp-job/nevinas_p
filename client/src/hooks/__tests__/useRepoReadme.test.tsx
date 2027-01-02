import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { githubApi, type GitHubReadme } from '@/utils/api';
import { useRepoReadme } from '../useRepoReadme';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('never shows a slow README under the next repository', async () => {
  const answer: Record<string, (content: string) => void> = {};
  vi.spyOn(githubApi, 'getRepoReadme').mockImplementation(
    (name) =>
      new Promise((resolve) => {
        answer[name] = (content) => resolve({ content } as GitHubReadme);
      }),
  );

  const { result, rerender } = renderHook(({ repo }) => useRepoReadme(repo), {
    initialProps: { repo: 'a' as string | null },
  });
  expect(result.current.loading).toBe(true);
  rerender({ repo: null });
  expect(result.current.loading).toBe(false);
  rerender({ repo: 'b' });

  await act(async () => answer.b('B'));
  await act(async () => answer.a('A'));
  expect(result.current).toEqual({ content: 'B', error: null, loading: false });
});
