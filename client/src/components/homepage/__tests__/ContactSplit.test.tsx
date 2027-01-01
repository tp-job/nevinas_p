import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ContactSplit from '../ContactSplit';

/**
 * The form is `noValidate` and used to check only the email, so a message with
 * no name and no text was sent and reported as received.
 */
const fetchMock = vi.fn();

const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => fireEvent.click(screen.getByRole('button', { name: /submit/i }));

beforeEach(() => {
  // framer-motion's whileInView needs it; jsdom has none.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  fetchMock.mockReset().mockResolvedValue(new Response(JSON.stringify({ success: true })));
  vi.stubGlobal('fetch', fetchMock);
  render(<ContactSplit />);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ContactSplit validation', () => {
  it('does not send when only the email is filled in', () => {
    fill('Email', 'someone@example.com');
    submit();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Please enter your name.');
    expect(screen.getByLabelText('Project')).toBeInvalid();
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid');
  });

  it('treats whitespace as empty', () => {
    fill('Name', '   ');
    fill('Email', 'someone@example.com');
    fill('Project', ' \n ');
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a malformed email', () => {
    fill('Name', 'Ada');
    fill('Email', 'not-an-email');
    fill('Project', 'A site');
    submit();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it('clears an error once the field is edited', () => {
    submit();
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    fill('Name', 'A');
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
  });

  it('sends a complete message without a deadline', async () => {
    fill('Name', 'Ada');
    fill('Email', 'ada@example.com');
    fill('Project', 'A site');
    submit();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get('name')).toBe('Ada');
    expect(body.get('message')).toBe('A site');
    expect(body.has('deadline')).toBe(false);
  });
});
