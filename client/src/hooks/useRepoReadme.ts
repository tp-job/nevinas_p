import { useEffect, useState } from "react";
import { ApiError, githubApi } from "@/utils/api";

interface ReadmeResult {
  repo: string;
  content: string | null;
  error: string | null;
}

/**
 * The README of the selected repository, or nothing while `repo` is null.
 *
 * Changing `repo` cancels the request in flight, so a slow answer for the
 * previous repository can never appear under the name of the current one.
 */
export function useRepoReadme(repo: string | null) {
  const [result, setResult] = useState<ReadmeResult | null>(null);

  useEffect(() => {
    if (!repo) return;
    const controller = new AbortController();
    githubApi.getRepoReadme(repo, { signal: controller.signal }).then(
      (readme) => {
        if (controller.signal.aborted) return;
        setResult({ repo, content: readme.content, error: null });
      },
      (err: unknown) => {
        if (controller.signal.aborted) return;
        // Prefer what the server actually said ("README not found for this
        // repository", "Request timed out after 35000ms") over a catch-all.
        const error =
          err instanceof ApiError
            ? err.message
            : "README not found or failed to load";
        setResult({ repo, content: null, error });
      },
    );
    return () => {
      controller.abort();
      setResult(null);
    };
  }, [repo]);

  const current = result?.repo === repo ? result : null;
  return {
    content: current?.content ?? null,
    error: current?.error ?? null,
    loading: repo !== null && current === null,
  };
}
