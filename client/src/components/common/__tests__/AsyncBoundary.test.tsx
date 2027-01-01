import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import AsyncBoundary from '../AsyncBoundary';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('AsyncBoundary', () => {
  it('offers a retry when the caller can re-run the request', () => {
    const onRetry = vi.fn();
    render(
      <AsyncBoundary loading={false} error="Failed" onRetry={onRetry}>
        content
      </AsyncBoundary>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows no dead button when there is nothing to retry', () => {
    render(
      <AsyncBoundary loading={false} error="Failed">
        content
      </AsyncBoundary>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('explains a slow load, but not a normal one', () => {
    vi.useFakeTimers();
    render(<AsyncBoundary loading>content</AsyncBoundary>);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText(/waking up the server/i)).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText(/waking up the server/i)).toBeInTheDocument();
  });
});
